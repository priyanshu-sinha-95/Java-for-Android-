(() => {
  const $ = (id) => document.getElementById(id);
  const output = $("output");
  const status = $("runStatus");
  const runBtn = $("runBtn");
  const fileName = $("fileName");
  let installPrompt = null;
  // Set this to your deployed Cloudflare Worker URL (see README).
  const COMPILER_ENDPOINT = "PASTE_YOUR_CLOUDFLARE_WORKER_URL_HERE";

  const starter = `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, Java!");
    }
}`;

  const completions = [
    {text:"public", displayText:"public — access modifier", className:"hint-keyword"},
    {text:"private", displayText:"private — access modifier"},
    {text:"protected", displayText:"protected — access modifier"},
    {text:"class", displayText:"class — declare a class"},
    {text:"static", displayText:"static — class member"},
    {text:"void", displayText:"void — no return value"},
    {text:"int", displayText:"int — integer type"},
    {text:"double", displayText:"double — decimal type"},
    {text:"float", displayText:"float — decimal type"},
    {text:"char", displayText:"char — character type"},
    {text:"boolean", displayText:"boolean — true or false"},
    {text:"String", displayText:"String — text type"},
    {text:"if", displayText:"if — conditional"},
    {text:"else", displayText:"else — alternative branch"},
    {text:"for", displayText:"for — loop", snippet:"for (int i = 0; i < 10; i++) {\n    \n}"},
    {text:"while", displayText:"while — loop", snippet:"while (condition) {\n    \n}"},
    {text:"switch", displayText:"switch — selection"},
    {text:"case", displayText:"case — switch option"},
    {text:"break", displayText:"break — exit loop or switch"},
    {text:"return", displayText:"return — send back a value"},
    {text:"main", displayText:"main — main method", snippet:"public static void main(String[] args) {\n    \n}"},
    {text:"sout", displayText:"sout — print a line", snippet:'System.out.println("");'},
    {text:"print", displayText:"print — print without new line", snippet:'System.out.print("");'},
    {text:"Scanner", displayText:"Scanner — take keyboard input"},
    {text:"new Scanner(System.in)", displayText:"Create Scanner input"},
    {text:"Math.sqrt()", displayText:"Square root"},
    {text:"Math.pow()", displayText:"Power"},
    {text:"length()", displayText:"String length"},
    {text:"equals()", displayText:"Compare strings"},
    {text:"nextInt()", displayText:"Read an integer"},
    {text:"nextLine()", displayText:"Read a line of text"},
    {text:"//", displayText:"Single-line comment"}
  ];

  const editor = CodeMirror.fromTextArea($("code"), {
    mode:"text/x-java", theme:"dracula", lineNumbers:true, indentUnit:4,
    tabSize:4, indentWithTabs:false, lineWrapping:true, autofocus:false,
    extraKeys: {
      "Tab": (cm) => {
        if (cm.state.completionActive) return CodeMirror.Pass;
        cm.replaceSelection("    ", "end");
      },
      "Ctrl-S": saveProgram,
      "Cmd-S": saveProgram,
      "Ctrl-Space": showSuggestions
    }
  });

  function showSuggestions(cm) {
    const cur = cm.getCursor();
    const line = cm.getLine(cur.line);
    const before = line.slice(0, cur.ch);
    const match = before.match(/[A-Za-z_][A-Za-z0-9_]*$/);
    const typed = match ? match[0] : "";
    const from = {line:cur.line, ch:cur.ch-typed.length};
    const list = completions
      .filter(item => !typed || item.text.toLowerCase().startsWith(typed.toLowerCase()))
      .map(item => ({
        text:item.snippet || item.text,
        displayText:item.displayText,
        render: function(el, self, data) {
          el.textContent = data.displayText;
        }
      }));
    if (list.length) cm.showHint({hint:() => ({list, from, to:cur}), completeSingle:false});
  }

  editor.on("inputRead", (cm, change) => {
    if (change.text.join("").match(/[A-Za-z]$/)) showSuggestions(cm);
  });
  editor.on("keyup", (cm, event) => {
    if (!["ArrowDown","ArrowUp","Enter","Escape","Tab"," ",".","("].includes(event.key) &&
        event.key.length === 1 && /[A-Za-z]/.test(event.key)) showSuggestions(cm);
  });

  function toast(message) {
    const t = $("toast"); t.textContent = message; t.classList.add("show");
    clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove("show"), 2100);
  }
  function getName() {
    let name = fileName.value.trim() || "Main.java";
    name = name.replace(/[^A-Za-z0-9_.-]/g, "_");
    if (!name.endsWith(".java")) name += ".java";
    fileName.value = name; return name;
  }
  function saveProgram() {
    const name = getName();
    const saved = JSON.parse(localStorage.getItem("jfa_programs") || "{}");
    saved[name] = editor.getValue();
    localStorage.setItem("jfa_programs", JSON.stringify(saved));
    localStorage.setItem("jfa_last_file", name);
    toast("Saved on this device");
  }
  function loadLast() {
    const saved = JSON.parse(localStorage.getItem("jfa_programs") || "{}");
    const last = localStorage.getItem("jfa_last_file");
    if (last && saved[last]) { fileName.value = last; editor.setValue(saved[last]); }
  }
  $("saveBtn").addEventListener("click", saveProgram);
  $("downloadBtn").addEventListener("click", () => {
    const blob = new Blob([editor.getValue()], {type:"text/x-java;charset=utf-8"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = getName(); a.click();
    URL.revokeObjectURL(url);
  });
  $("newBtn").addEventListener("click", () => {
    if (editor.getValue().trim() && !confirm("Start a new program? Save your current code first if you need it.")) return;
    fileName.value = "Main.java"; editor.setValue(starter); output.textContent = "New program ready."; status.textContent = "Ready";
  });
  $("clearBtn").addEventListener("click", () => output.textContent = "Output cleared.");

  async function runProgram() {
    const source = editor.getValue();
    if (!source.trim()) { output.textContent = "Write some Java code first."; return; }
    runBtn.disabled = true; runBtn.textContent = "Running…"; status.textContent = "Compiling";
    output.textContent = "Sending your program to the online compiler…";
    try {
      if (COMPILER_ENDPOINT.startsWith("PASTE_")) {
        throw new Error("Compiler setup is not finished yet. Follow the Cloudflare Worker setup in README.md, then add its URL to app.js.");
      }
      const response = await fetch(COMPILER_ENDPOINT, {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({language:"java", version:"15.0.2", files:[{name:getName(), content:source}]})
      });
      if (!response.ok) {
        const detail = await response.text();
        throw new Error("Compiler service returned HTTP " + response.status + (detail ? ": " + detail.slice(0,220) : ""));
      }
      const data = await response.json();
      const compile = data.compile || {};
      const run = data.run || {};
      const parts = [];
      if (compile.stderr) parts.push("Compilation errors:\n" + compile.stderr);
      if (compile.output) parts.push(compile.output);
      if (run.stdout) parts.push(run.stdout);
      if (run.stderr) parts.push("Program message:\n" + run.stderr);
      if (!parts.length) parts.push(run.code === 0 ? "Program finished successfully (no output)." : "Program finished with exit code " + run.code + ".");
      output.textContent = parts.join("\n\n");
      status.textContent = run.code === 0 ? "Finished" : "Check output";
    } catch (err) {
      output.textContent = "Could not reach the online compiler.\n\nCheck your internet connection and try again. If the problem continues, the compiler service may be temporarily unavailable.\n\nTechnical detail: " + err.message;
      status.textContent = "Connection problem";
    } finally {
      runBtn.disabled = false; runBtn.innerHTML = "<span>▶</span> Run program";
    }
  }
  runBtn.addEventListener("click", runProgram);

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault(); installPrompt = event;
  });
  $("installBtn").addEventListener("click", async () => {
    if (installPrompt) {
      installPrompt.prompt();
      await installPrompt.userChoice;
      installPrompt = null;
      return;
    }
    $("installHelp").hidden = false;
  });
  $("closeInstallHelp").addEventListener("click", () => $("installHelp").hidden = true);
  $("installHelp").addEventListener("click", (event) => {
    if (event.target === $("installHelp")) $("installHelp").hidden = true;
  });
  if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(()=>{}));
  loadLast();
})();