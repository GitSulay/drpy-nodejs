import fs from "fs-extra";
import { resolvePath, isSafePath } from "../utils/pathHelper.js";
import { decodeDsSource } from "../utils/dsHelper.js";

export const list_directory = async (args) => {
    const dirPath = args?.path || ".";
    if (!isSafePath(dirPath)) {
        throw new Error("Access denied");
    }
    const fullPath = resolvePath(dirPath);
    const files = await fs.readdir(fullPath, { withFileTypes: true });
    return {
        content: [
            {
                type: "text",
                text: JSON.stringify(
                    files.map((f) => ({
                        name: f.name,
                        isDirectory: f.isDirectory(),
                    })),
                    null,
                    2
                ),
            },
        ],
    };
};

export const read_file = async (args) => {
    const filePath = args?.path;
    if (!filePath || !isSafePath(filePath)) {
        throw new Error("Invalid path");
    }

    // Check if it's an image file
    const imageExts = ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.ico', '.bmp', '.tiff', '.tif'];
    const isImage = imageExts.some(ext => filePath.toLowerCase().endsWith(ext));

    if (isImage) {
        // Read as buffer and convert to base64
        const buffer = await fs.readFile(resolvePath(filePath));
        const base64 = buffer.toString('base64');
        // Get mime type
        const ext = filePath.split('.').pop().toLowerCase();
        const mimeTypes = {
            'png': 'image/png',
            'jpg': 'image/jpeg',
            'jpeg': 'image/jpeg',
            'gif': 'image/gif',
            'svg': 'image/svg+xml',
            'webp': 'image/webp',
            'ico': 'image/x-icon',
            'bmp': 'image/bmp',
            'tiff': 'image/tiff',
            'tif': 'image/tiff'
        };
        const mimeType = mimeTypes[ext] || 'image/png';

        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify({
                        type: 'image',
                        mimeType,
                        dataUrl: `data:${mimeType};base64,${base64}`
                    }),
                },
            ],
        };
    }

    // Read as text for non-image files
    let content = await fs.readFile(resolvePath(filePath), "utf-8");

    // Attempt to decode if it's a JS file (for DS sources)
    if (filePath.endsWith('.js')) {
         content = await decodeDsSource(content);
    }

    return {
        content: [
            {
                type: "text",
                text: JSON.stringify({
                    type: 'text',
                    content
                }),
            },
        ],
    };
};

export const write_file = async (args) => {
    const filePath = args?.path;
    const content = args?.content;
    if (!filePath || !isSafePath(filePath)) {
        throw new Error("Invalid path");
    }
    await fs.outputFile(resolvePath(filePath), content);
    return {
        content: [
            {
                type: "text",
                text: `Successfully wrote to ${filePath}`,
            },
        ],
    };
};

export const delete_file = async (args) => {
    const filePath = args?.path;
    if (!filePath || !isSafePath(filePath)) {
        throw new Error("Invalid path");
    }
    await fs.remove(resolvePath(filePath));
    return {
        content: [
            {
                type: "text",
                text: `Successfully deleted ${filePath}`,
            },
        ],
    };
};

function applyEdits(lines, edits) {
    const results = [];

    for (const edit of edits) {
        const op = edit.operation;
        const { start_line, end_line, content, search, replacement } = edit;

        if (op === "replace_lines") {
            if (start_line < 1 || start_line > lines.length) {
                throw new Error(`replace_lines: start_line ${start_line} out of range (1-${lines.length})`);
            }
            const end = Math.min(end_line || start_line, lines.length);
            if (end < start_line) {
                throw new Error(`replace_lines: end_line ${end} < start_line ${start_line}`);
            }
            const newLines = (content || "").split("\n");
            lines.splice(start_line - 1, end - start_line + 1, ...newLines);
            results.push(`Replaced lines ${start_line}-${end} with ${newLines.length} line(s)`);
        } else if (op === "delete_lines") {
            if (start_line < 1 || start_line > lines.length) {
                throw new Error(`delete_lines: start_line ${start_line} out of range (1-${lines.length})`);
            }
            const end = Math.min(end_line || start_line, lines.length);
            if (end < start_line) {
                throw new Error(`delete_lines: end_line ${end} < start_line ${start_line}`);
            }
            const count = end - start_line + 1;
            lines.splice(start_line - 1, count);
            results.push(`Deleted lines ${start_line}-${end} (${count} line(s))`);
        } else if (op === "insert_lines") {
            if (start_line < 0 || start_line > lines.length) {
                throw new Error(`insert_lines: start_line ${start_line} out of range (0-${lines.length})`);
            }
            const newLines = (content || "").split("\n");
            lines.splice(start_line, 0, ...newLines);
            const insertPos = start_line === 0 ? "beginning" : `after line ${start_line}`;
            results.push(`Inserted ${newLines.length} line(s) ${insertPos}`);
        } else if (op === "replace_text") {
            if (!search) {
                throw new Error("replace_text: 'search' is required");
            }
            let totalReplacements = 0;
            const lineStart = Math.max(1, start_line || 1);
            const lineEnd = Math.min(end_line || lines.length, lines.length);
            for (let i = lineStart - 1; i < lineEnd; i++) {
                const before = lines[i];
                lines[i] = lines[i].split(search).join(replacement || "");
                if (lines[i] !== before) totalReplacements++;
            }
            results.push(`Replaced text "${search}" → "${replacement || ""}" in lines ${lineStart}-${lineEnd} (${totalReplacements} line(s) changed)`);
        } else {
            throw new Error(`Unknown operation: ${op}`);
        }
    }

    return results;
}

export const edit_file = async (args) => {
    const filePath = args?.path;
    const edits = args?.edits;
    const dryRun = args?.dry_run || false;

    if (!filePath || !isSafePath(filePath)) {
        throw new Error("Invalid path");
    }
    if (!edits || !Array.isArray(edits) || edits.length === 0) {
        throw new Error("edits must be a non-empty array of edit operations");
    }

    const fullPath = resolvePath(filePath);

    if (!(await fs.pathExists(fullPath))) {
        throw new Error(`File not found: ${filePath}`);
    }

    let content = await fs.readFile(fullPath, "utf-8");
    const originalContent = content;
    const lines = content.split("\n");

    const summaries = applyEdits(lines, edits);

    content = lines.join("\n");

    if (!dryRun) {
        await fs.writeFile(fullPath, content, "utf-8");
    }

    const diffLines = [];
    const origLines = originalContent.split("\n");
    const newLines = content.split("\n");
    const maxLen = Math.max(origLines.length, newLines.length);
    for (let i = 0; i < maxLen; i++) {
        const o = origLines[i];
        const n = newLines[i];
        if (o !== n) {
            if (o === undefined) {
                diffLines.push({ line: i + 1, type: "added", content: n });
            } else if (n === undefined) {
                diffLines.push({ line: i + 1, type: "removed", content: o });
            } else {
                diffLines.push({ line: i + 1, type: "changed", old: o, new: n });
            }
        }
    }

    const diffSummary = diffLines.length > 50
        ? diffLines.slice(0, 50).concat([{ line: "...", type: "truncated", content: `${diffLines.length - 50} more changes` }])
        : diffLines;

    return {
        content: [
            {
                type: "text",
                text: JSON.stringify({
                    file: filePath,
                    dry_run: dryRun,
                    operations: summaries,
                    changes: diffLines.length,
                    diff: diffSummary,
                }, null, 2),
            },
        ],
    };
};
