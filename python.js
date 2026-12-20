// 1. Real Persistent Dark / Light Mode Toggle (Works across all pages)
const themeToggle = document.getElementById("theme-toggle");

function applySavedTheme() {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "light") {
        document.body.classList.add("light-mode");
        if (themeToggle) themeToggle.checked = true;
    } else {
        document.body.classList.remove("light-mode");
        if (themeToggle) themeToggle.checked = false;
    }
}

applySavedTheme();

if (themeToggle) {
    themeToggle.addEventListener("change", () => {
        if (themeToggle.checked) {
            document.body.classList.add("light-mode");
            localStorage.setItem("theme", "light");
        } else {
            document.body.classList.remove("light-mode");
            localStorage.setItem("theme", "dark");
        }
    });
}

// 2. Typing Effect (Only runs on index.html where #typed-text exists)
const typedTextEl = document.getElementById("typed-text");

if (typedTextEl) {
    const phrases = [
        "13-year-old Python Developer",
        "Python Basics Certified (85%)",
        "Building cool things with Python..."
    ];

    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function typeEffect() {
        const currentPhrase = phrases[phraseIndex];

        if (isDeleting) {
            typedTextEl.textContent = currentPhrase.substring(0, charIndex - 1);
            charIndex--;
        } else {
            typedTextEl.textContent = currentPhrase.substring(0, charIndex + 1);
            charIndex++;
        }

        let speed = isDeleting ? 40 : 80;

        if (!isDeleting && charIndex === currentPhrase.length) {
            speed = 1800;
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            speed = 400;
        }

        setTimeout(typeEffect, speed);
    }

    document.addEventListener("DOMContentLoaded", typeEffect);
}

// 3. Copy Code Button (Works on projects.html)
const copyButtons = document.querySelectorAll(".copy-btn");

copyButtons.forEach((button) => {
    const targetId = button.getAttribute("data-target");
    if (!targetId) return; // Skip clear buttons in playground

    button.addEventListener("click", () => {
        const codeElement = document.getElementById(targetId);

        if (codeElement) {
            navigator.clipboard.writeText(codeElement.textContent).then(() => {
                button.textContent = "Copied!";
                button.classList.add("copied");
                setTimeout(() => {
                    button.textContent = "Copy Code";
                    button.classList.remove("copied");
                }, 1800);
            });
        }
    });
});

// 4. Certificate Image Zoom Modal (Only runs on certificates.html)
const modal = document.getElementById("cert-modal");
const modalImg = document.getElementById("modal-img");
const certWrappers = document.querySelectorAll(".cert-img-wrapper");
const closeModalBtn = document.querySelector(".close-modal");

if (modal && modalImg && certWrappers.length > 0 && closeModalBtn) {
    certWrappers.forEach((wrapper) => {
        wrapper.addEventListener("click", () => {
            const img = wrapper.querySelector("img");
            if (img) {
                modalImg.src = img.src;
                modalImg.alt = img.alt;
            }
            modal.style.display = "block";
        });
    });

    closeModalBtn.addEventListener("click", () => {
        modal.style.display = "none";
    });

    window.addEventListener("click", (event) => {
        if (event.target === modal) {
            modal.style.display = "none";
        }
    });
}

// 5. Pure JavaScript Python-Basics Playground (No Pyodide / Works Offline)
(function initPythonPlayground() {
    const editorEl = document.getElementById("python-editor");
    const outputEl = document.getElementById("python-output");
    const runBtn = document.getElementById("run-code-btn");
    const clearCodeBtn = document.getElementById("clear-code-btn");
    const clearOutputBtn = document.getElementById("clear-output-btn");
    const snippetBtns = document.querySelectorAll(".snippet-btn");

    if (!editorEl || !outputEl || !runBtn) return;

    const snippets = {
        basics: 'name = input("What is your name? ")\nage = int(input("How old are you? "))\nprint(f"Hi {name}! In 5 years you will be {age + 5}.")\nprint("10 // 3 =", 10 // 3, "| 2 ** 4 =", 2 ** 4)',
        logic: 'score = 85\nhas_badge = True\n\nif score >= 80 and has_badge:\n    print("Certified Python Developer!")\nelif score >= 50 or has_badge:\n    print("Good progress!")\nelse:\n    print("Keep practicing!")\nprint("not False is:", not False)',
        func: 'def add(a, b):\n    return a + b\n\ndef greet(user):\n    print(f"Welcome back, {user}!")\n\ngreet("Ahmed")\nresult = add(15, 27)\nprint("15 + 27 =", result)',
        oop: 'class Developer:\n    def __init__(self, name, lang):\n        self.name = name\n        self.lang = lang\n\n    def introduce(self):\n        print(f"I am {self.name} and I love {self.lang}!")\n\nahmed = Developer("Ahmed", "Python")\nahmed.introduce()'
    };

    function formatPyValue(val) {
        if (val === true) return "True";
        if (val === false) return "False";
        if (val === null || val === undefined) return "None";
        if (Array.isArray(val)) return "[" + val.map(formatPyValue).join(", ") + "]";
        if (typeof val === "object") return JSON.stringify(val);
        return String(val);
    }

    function runMiniPython(source) {
        const output = [];

        const pyBuiltins = {
            print: (...args) => {
                output.push(args.map(formatPyValue).join(" "));
            },
            input: (msg = "") => {
                const res = window.prompt(String(msg));
                const val = res === null ? "" : res;
                output.push(`${msg}${val}`);
                return val;
            },
            int: (x) => {
                const n = parseInt(x, 10);
                if (Number.isNaN(n)) throw new Error(`ValueError: invalid literal for int(): '${x}'`);
                return n;
            },
            float: (x) => {
                const n = parseFloat(x);
                if (Number.isNaN(n)) throw new Error(`ValueError: could not convert string to float: '${x}'`);
                return n;
            },
            str: (x) => formatPyValue(x),
            bool: (x) => Boolean(x),
            len: (x) => {
                if (x == null) throw new Error("TypeError: object has no len()");
                return x.length !== undefined ? x.length : Object.keys(x).length;
            },
            type: (x) => {
                if (typeof x === "boolean") return "<class 'bool'>";
                if (typeof x === "number") return Number.isInteger(x) ? "<class 'int'>" : "<class 'float'>";
                if (typeof x === "string") return "<class 'str'>";
                if (Array.isArray(x)) return "<class 'list'>";
                if (x === null) return "<class 'NoneType'>";
                return "<class 'object'>";
            },
            range: (...args) => {
                let start = 0, stop = 0, step = 1;
                if (args.length === 1) stop = args[0];
                else if (args.length === 2) { start = args[0]; stop = args[1]; }
                else { start = args[0]; stop = args[1]; step = args[2]; }
                const arr = [];
                for (let i = start; step > 0 ? i < stop : i > stop; i += step) arr.push(i);
                return arr;
            }
        };

        function transpileExpr(expr) {
            let e = expr;

            // Convert f-strings: f"..." or f'...'
            e = e.replace(/f(["'])((?:\\.|(?!\1).)*)\1/g, (_, q, inner) => {
                return "`" + inner.replace(/\{([^}]+)\}/g, "${$1}") + "`";
            });

            // Split on string literals so we only replace keywords/operators outside strings
            const parts = e.split(/(`(?:\\.|[^`])*`|"(?:\\.|[^"])*"|'(?:\\.|[^'])*')/g);
            for (let i = 0; i < parts.length; i += 2) {
                parts[i] = parts[i]
                    .replace(/\bTrue\b/g, "true")
                    .replace(/\bFalse\b/g, "false")
                    .replace(/\bNone\b/g, "null")
                    .replace(/\band\b/g, "&&")
                    .replace(/\bor\b/g, "||")
                    .replace(/\bnot\s+/g, "!")
                    .replace(/\bself\./g, "this.")
                    .replace(/\bself\b/g, "this")
                    .replace(/([A-Za-z0-9_)\]]+)\s*\/\/\s*([A-Za-z0-9_(\[]+)/g, "Math.floor($1 / $2)")
                    .replace(/==/g, "===")
                    .replace(/!=/g, "!==");
            }
            return parts.join("");
        }

        const lines = source.replace(/\r\n/g, "\n").split("\n");
        const jsLines = [];
        const indentStack = [0];
        const declaredVars = new Set();
        const classNames = new Set();
        let inClass = false;
        let classIndent = -1;

        function closeBlocks(targetIndent) {
            while (indentStack.length > 1 && targetIndent < indentStack[indentStack.length - 1]) {
                indentStack.pop();
                jsLines.push("}");
                if (inClass && indentStack[indentStack.length - 1] <= classIndent) {
                    inClass = false;
                    classIndent = -1;
                }
            }
        }

        function addNewKeyword(expr) {
            for (const cls of classNames) {
                const re = new RegExp(`\\b${cls}\\s*\\(`, "g");
                expr = expr.replace(re, (match, offset, full) => {
                    const prefix = full.slice(Math.max(0, offset - 4), offset);
                    return prefix === "new " ? match : `new ${match}`;
                });
            }
            return expr;
        }

        for (const rawLine of lines) {
            const noComment = rawLine.replace(/#(?=(?:[^"']*["'][^"']*["'])*[^"']*$).*$/, "");
            if (noComment.trim() === "") continue;

            const indent = noComment.match(/^\s*/)[0].length;
            const line = noComment.trim();

            if (indent < indentStack[indentStack.length - 1]) {
                closeBlocks(indent);
            }

            let m = line.match(/^class\s+(\w+)(?:\([^)]*\))?\s*:$/);
            if (m) {
                classNames.add(m[1]);
                inClass = true;
                classIndent = indent;
                jsLines.push(`class ${m[1]} {`);
                indentStack.push(indent + 4);
                continue;
            }

            m = line.match(/^def\s+(\w+)\s*\(([^)]*)\)\s*:$/);
            if (m) {
                const params = m[2]
                    .split(",")
                    .map((p) => p.trim())
                    .filter((p) => p && p !== "self")
                    .join(", ");
                if (inClass) {
                    const methodName = m[1] === "__init__" ? "constructor" : m[1];
                    jsLines.push(`${methodName}(${params}) {`);
                } else {
                    jsLines.push(`function ${m[1]}(${params}) {`);
                }
                indentStack.push(indent + 4);
                continue;
            }

            m = line.match(/^if\s+(.+):$/);
            if (m) {
                jsLines.push(`if (${transpileExpr(m[1])}) {`);
                indentStack.push(indent + 4);
                continue;
            }

            m = line.match(/^elif\s+(.+):$/);
            if (m) {
                jsLines.push(`else if (${transpileExpr(m[1])}) {`);
                indentStack.push(indent + 4);
                continue;
            }

            if (/^else\s*:$/.test(line)) {
                jsLines.push("else {");
                indentStack.push(indent + 4);
                continue;
            }

            m = line.match(/^return(?:\s+(.*))?$/);
            if (m) {
                jsLines.push(`return ${m[1] ? transpileExpr(m[1]) : ""};`);
                continue;
            }

            m = line.match(/^([a-zA-Z_]\w*(?:\.[a-zA-Z_]\w*)?)\s*=\s*(?!=)(.+)$/);
            if (m) {
                const lhs = m[1].replace(/^self\./, "this.");
                const rhs = addNewKeyword(transpileExpr(m[2]));
                if (lhs.includes(".") || declaredVars.has(lhs)) {
                    jsLines.push(`${lhs} = ${rhs};`);
                } else {
                    declaredVars.add(lhs);
                    jsLines.push(`let ${lhs} = ${rhs};`);
                }
                continue;
            }

            jsLines.push(`${addNewKeyword(transpileExpr(line))};`);
        }

        closeBlocks(0);

        const fn = new Function(
            "print", "input", "int", "float", "str", "bool", "len", "type", "range",
            jsLines.join("\n")
        );

        fn(
            pyBuiltins.print,
            pyBuiltins.input,
            pyBuiltins.int,
            pyBuiltins.float,
            pyBuiltins.str,
            pyBuiltins.bool,
            pyBuiltins.len,
            pyBuiltins.type,
            pyBuiltins.range
        );

        return output.length ? output.join("\n") : "(Program finished with no output)";
    }

    function executeEditorCode() {
        outputEl.textContent = "Running...";
        try {
            const result = runMiniPython(editorEl.value);
            outputEl.textContent = result;
        } catch (err) {
            outputEl.textContent = "Error:\n" + (err && err.message ? err.message : String(err));
        }
    }

    runBtn.addEventListener("click", executeEditorCode);

    if (clearCodeBtn) {
        clearCodeBtn.addEventListener("click", () => {
            editorEl.value = "";
            editorEl.focus();
        });
    }

    if (clearOutputBtn) {
        clearOutputBtn.addEventListener("click", () => {
            outputEl.textContent = "";
        });
    }

    snippetBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            const key = btn.getAttribute("data-snippet");
            if (snippets[key]) {
                editorEl.value = snippets[key];
                executeEditorCode();
            }
        });
    });

    editorEl.addEventListener("keydown", (e) => {
        if (e.key === "Tab") {
            e.preventDefault();
            const start = editorEl.selectionStart;
            const end = editorEl.selectionEnd;
            editorEl.value = editorEl.value.substring(0, start) + "    " + editorEl.value.substring(end);
            editorEl.selectionStart = editorEl.selectionEnd = start + 4;
        }
    });
})();
