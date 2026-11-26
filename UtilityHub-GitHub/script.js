"use strict";

const translations = {
  pt: {
    navTools: "Ferramentas", navAbout: "Sobre",
    heroTitle: "Tudo o que você precisa, em um só lugar.",
    heroSubtitle: "Ferramentas rápidas e práticas para simplificar suas tarefas do dia a dia.",
    searchLabel: "Buscar ferramentas", searchPlaceholder: "Buscar ferramentas...",
    adLabel: "Espaço para anúncio",
    allToolsTitle: "Todas as ferramentas", clearSearch: "Limpar busca",
    emptyTitle: "Nenhuma ferramenta encontrada", emptyDescription: "Tente buscar por outro nome ou descrição.",
    footerDescription: "Ferramentas simples e gratuitas para o seu dia a dia.",
    footerTools: "Ferramentas", footerAllTools: "Todas as ferramentas",
    footerAbout: "Sobre", footerPrivacy: "Privacidade", footerTerms: "Termos de uso",
    footerRights: "Todos os direitos reservados.",
    close: "Fechar", calculate: "Calcular", convert: "Converter", copy: "Copiar",
    result: "Resultado", copied: "Copiado para a área de transferência",
    invalid: "Preencha todos os campos corretamente.",
    soundOn: "Som ligado", soundOff: "Som desligado",
    enableSounds: "Ativar sons", disableSounds: "Desativar sons",
    soundUnavailable: "Áudio indisponível neste navegador.",
    soundError: "Não foi possível iniciar o áudio."
  },
  en: {
    navTools: "Tools", navAbout: "About",
    heroTitle: "Everything you need, in one place.",
    heroSubtitle: "Fast, practical tools to simplify your everyday tasks.",
    searchLabel: "Search tools", searchPlaceholder: "Search tools...",
    adLabel: "Advertisement space",
    allToolsTitle: "All tools", clearSearch: "Clear search",
    emptyTitle: "No tools found", emptyDescription: "Try searching by another name or description.",
    footerDescription: "Simple, free tools for your everyday needs.",
    footerTools: "Tools", footerAllTools: "All tools",
    footerAbout: "About", footerPrivacy: "Privacy", footerTerms: "Terms of use",
    footerRights: "All rights reserved.",
    close: "Close", calculate: "Calculate", convert: "Convert", copy: "Copy",
    result: "Result", copied: "Copied to clipboard",
    invalid: "Please fill in all fields correctly.",
    soundOn: "Sound on", soundOff: "Sound off",
    enableSounds: "Enable sounds", disableSounds: "Disable sounds",
    soundUnavailable: "Audio is unavailable in this browser.",
    soundError: "Could not start audio."
  }
};

const tools = [
  { id:"percentage", icon:"%", pt:{name:"Calculadora de porcentagem",desc:"Calcule a porcentagem de um valor de forma rápida."}, en:{name:"Percentage calculator",desc:"Quickly calculate the percentage of a value."} },
  { id:"average", icon:"∑", pt:{name:"Calculadora de média",desc:"Calcule a média aritmética de uma lista de números."}, en:{name:"Average calculator",desc:"Calculate the arithmetic mean of a list of numbers."} },
  { id:"discount", icon:"%", pt:{name:"Calculadora de desconto",desc:"Descubra o valor com desconto e a economia."}, en:{name:"Discount calculator",desc:"Find the discounted price and your savings."} },
  { id:"wordcount", icon:"W", pt:{name:"Contador de palavras",desc:"Conte palavras e caracteres em um texto."}, en:{name:"Word counter",desc:"Count words and characters in a text."} },
  { id:"charcount", icon:"Aa", pt:{name:"Contador de caracteres",desc:"Conte caracteres com ou sem espaços."}, en:{name:"Character counter",desc:"Count characters with or without spaces."} },
  { id:"case", icon:"A↔", pt:{name:"Conversor de maiúsculas",desc:"Converta textos para maiúsculas ou minúsculas."}, en:{name:"Text case converter",desc:"Convert text to uppercase or lowercase."} },
  { id:"spaces", icon:"_", pt:{name:"Remover espaços duplicados",desc:"Limpe espaços extras e mantenha linhas organizadas."}, en:{name:"Remove duplicate spaces",desc:"Clean extra spaces and keep lines organized."} },
  { id:"hexrgb", icon:"#", pt:{name:"HEX para RGB",desc:"Converta códigos de cor HEX para RGB."}, en:{name:"HEX to RGB",desc:"Convert HEX color codes to RGB."} },
  { id:"rgbhex", icon:"◉", pt:{name:"RGB para HEX",desc:"Converta valores RGB para formato hexadecimal."}, en:{name:"RGB to HEX",desc:"Convert RGB values to hexadecimal format."} },
  { id:"preview", icon:"◆", pt:{name:"Visualizador de cores",desc:"Visualize uma cor escolhida em tempo real."}, en:{name:"Color preview",desc:"Preview a selected color in real time."} },
  { id:"randomnumber", icon:"#", pt:{name:"Gerador de número aleatório",desc:"Gere números aleatórios dentro de um intervalo."}, en:{name:"Random number generator",desc:"Generate random numbers within a range."} },
  { id:"randomname", icon:"@", pt:{name:"Gerador de nomes aleatórios",desc:"Gere nomes aleatórios para testes e projetos."}, en:{name:"Random name generator",desc:"Generate random names for tests and projects."} },
  { id:"unit", icon:"⇄", pt:{name:"Conversor de unidades",desc:"Converta comprimento, peso e temperatura."}, en:{name:"Unit converter",desc:"Convert length, weight and temperature."} },
  { id:"stopwatch", icon:"◷", pt:{name:"Cronômetro",desc:"Meça o tempo com controles de iniciar e parar."}, en:{name:"Stopwatch",desc:"Measure time with start and stop controls."} }
];

let language = "pt";
let soundsEnabled = false;
let audioContext = null;

const $ = (selector, root=document) => root.querySelector(selector);
const grid = $("#toolsGrid");
const search = $("#toolSearch");
const dialog = $("#toolDialog");
const workspace = $("#toolWorkspace");

function t(key) { return translations[language][key] ?? key; }
function toolText(tool) { return tool[language]; }

function renderTools() {
  const query = search.value.trim().toLowerCase();
  const filtered = tools.filter(tool => {
    const text = toolText(tool);
    return !query || `${text.name} ${text.desc}`.toLowerCase().includes(query);
  });
  grid.innerHTML = filtered.map(tool => {
    const text = toolText(tool);
    return `<button class="tool-card" type="button" data-tool="${tool.id}">
      <span class="tool-card-top"><span class="tool-icon" aria-hidden="true">${tool.icon}</span><span class="tool-arrow" aria-hidden="true">↗</span></span>
      <h3>${text.name}</h3><p>${text.desc}</p>
    </button>`;
  }).join("");
  grid.hidden = filtered.length === 0;
  $("#emptyState").hidden = filtered.length !== 0;
  $("#clearSearch").hidden = !query;
  $("#toolsHeading").textContent = t("allToolsTitle");
  grid.querySelectorAll(".tool-card").forEach(card => {
    card.addEventListener("click", () => openTool(card.dataset.tool));
    card.addEventListener("mouseenter", () => playSound("hover"));
  });
}

function applyLanguage(nextLanguage) {
  language = nextLanguage;
  document.documentElement.lang = language === "pt" ? "pt-BR" : "en";
  document.title = language === "pt"
    ? "UtilityHub — Ferramentas gratuitas online"
    : "UtilityHub — Free online tools";
  document.querySelector('meta[name="description"]').content = language === "pt"
    ? "Calculadoras, ferramentas de texto, conversores de cores, geradores e utilidades gratuitas em um só lugar."
    : "Free calculators, text tools, color converters, generators and utilities in one place.";
  document.querySelectorAll("[data-i18n]").forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  $("#languageLabel").textContent = language === "pt" ? "EN" : "PT";
  $("#languageToggle").setAttribute("aria-label", language === "pt" ? "Mudar para inglês" : "Switch to Portuguese");
  updateSoundButton();
  renderTools();
  if (dialog.open) {
    const id = dialog.dataset.toolId;
    if (id) openTool(id, true);
  }
}

function openTool(id, keepOpen=false) {
  const tool = tools.find(item => item.id === id);
  if (!tool) return;
  dialog.dataset.toolId = id;
  const text = toolText(tool);
  $("#dialogTitle").textContent = text.name;
  $("#dialogDescription").textContent = text.desc;
  workspace.innerHTML = toolTemplates[id]();
  attachToolEvents(id);
  if (!keepOpen) {
    dialog.showModal();
    playSound("open");
  }
}

function field(label, id, type="text", value="", extra="") {
  return `<div class="field"><label for="${id}">${label}</label><input id="${id}" type="${type}" value="${value}" ${extra}></div>`;
}
function button(text, cls="primary-button", id="") {
  return `<button type="button" class="${cls}"${id ? ` id="${id}"` : ""}>${text}</button>`;
}
function resultHtml(value="", detail="") {
  return `<div class="result-box" id="resultBox" hidden><div><div class="result-main" id="resultMain">${value}</div><div class="result-detail" id="resultDetail">${detail}</div></div><button type="button" class="copy-button" id="copyResult">${t("copy")}</button></div><div class="error-message" id="errorMessage" role="alert"></div>`;
}
function showResult(value, detail="", animate=true) {
  const resultBox = $("#resultBox");
  const errorMessage = $("#errorMessage");
  resultBox.hidden = false;
  $("#resultMain").textContent = value;
  $("#resultDetail").textContent = detail;
  errorMessage.textContent = "";
  errorMessage.classList.remove("error-pop");
  resultBox.classList.remove("result-pop");
  if (animate) {
    requestAnimationFrame(() => resultBox.classList.add("result-pop"));
    playSound("result");
  }
}
function showError(message=t("invalid")) {
  const resultBox = $("#resultBox");
  const errorMessage = $("#errorMessage");
  resultBox.hidden = true;
  resultBox.classList.remove("result-pop");
  errorMessage.textContent = message;
  errorMessage.classList.remove("error-pop");
  requestAnimationFrame(() => errorMessage.classList.add("error-pop"));
  playSound("error");
}
function numberValue(id) { return Number($(id).value); }
function isValidNumber(id) { return $(id).value.trim() !== "" && Number.isFinite(numberValue(id)); }

function copyText(text) {
  navigator.clipboard?.writeText(text).then(() => toast(t("copied"))).catch(() => fallbackCopy(text));
}
function fallbackCopy(text) {
  const area = document.createElement("textarea");
  area.value = text;
  document.body.appendChild(area);
  area.select();
  document.execCommand("copy");
  area.remove();
  toast(t("copied"));
}
function attachCopy() {
  $("#copyResult")?.addEventListener("click", () => copyText($("#resultMain").textContent));
}
function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(el.timer);
  el.timer = setTimeout(() => el.classList.remove("show"), 1800);
}

function updateSoundButton() {
  const action = soundsEnabled ? t("disableSounds") : t("enableSounds");
  $("#soundLabel").textContent = soundsEnabled ? t("soundOn") : t("soundOff");
  $("#soundToggle").setAttribute("aria-pressed", String(soundsEnabled));
  $("#soundToggle").setAttribute("aria-label", action);
  $("#soundToggle").title = action;
}

function playSound(type) {
  if (!soundsEnabled || !audioContext) return;
  if (audioContext.state === "suspended") {
    audioContext.resume().then(() => playSound(type)).catch(() => toast(t("soundError")));
    return;
  }
  if (audioContext.state !== "running") return;
  const patterns = {
    hover: { start: 540, end: 590, duration: .055, volume: .08 },
    open: { start: 430, end: 620, duration: .12, volume: .18 },
    result: { start: 620, end: 820, duration: .15, volume: .22 },
    error: { start: 340, end: 250, duration: .13, volume: .16 },
    toggle: { start: 500, end: 720, duration: .12, volume: .2 }
  };
  const sound = patterns[type];
  if (!sound) return;

  const startTime = audioContext.currentTime;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(sound.start, startTime);
  oscillator.frequency.linearRampToValueAtTime(sound.end, startTime + sound.duration);
  gain.gain.setValueAtTime(.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(sound.volume, startTime + .01);
  gain.gain.exponentialRampToValueAtTime(.0001, startTime + sound.duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + sound.duration);
}

function toggleSounds() {
  if (soundsEnabled) {
    soundsEnabled = false;
    updateSoundButton();
    return;
  }
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) {
    toast(t("soundUnavailable"));
    return;
  }
  try {
    audioContext ??= new AudioContextConstructor();
  } catch {
    toast(t("soundUnavailable"));
    return;
  }
  const enable = () => {
    soundsEnabled = true;
    updateSoundButton();
    playSound("toggle");
  };
  if (audioContext.state === "suspended") {
    audioContext.resume().then(enable).catch(() => toast(t("soundError")));
  } else {
    enable();
  }
}

const toolTemplates = {
  percentage: () => `<div class="field-grid">${field(language==="pt"?"Valor":"Value","pctValue","number","","placeholder=\"100\"")}${field(language==="pt"?"Porcentagem":"Percentage","pctPercent","number","","placeholder=\"15\"")}</div><div class="actions">${button(t("calculate"))}</div>${resultHtml()}`,
  average: () => `<div class="field full"><label for="averageValues">${language==="pt"?"Números separados por vírgula":"Numbers separated by commas"}</label><input id="averageValues" type="text" placeholder="10, 20, 30"></div><div class="actions">${button(t("calculate"))}</div>${resultHtml()}`,
  discount: () => `<div class="field-grid">${field(language==="pt"?"Preço original":"Original price","discountPrice","number","","placeholder=\"100\"")}${field(language==="pt"?"Desconto (%)":"Discount (%)","discountPercent","number","","placeholder=\"20\"")}</div><div class="actions">${button(t("calculate"))}</div>${resultHtml()}`,
  wordcount: () => `<div class="field full"><label for="wordText">${language==="pt"?"Texto":"Text"}</label><textarea id="wordText" placeholder="${language==="pt"?"Digite ou cole seu texto aqui...":"Type or paste your text here..."}"></textarea></div>${resultHtml()}`,
  charcount: () => `<div class="field full"><label for="charText">${language==="pt"?"Texto":"Text"}</label><textarea id="charText" placeholder="${language==="pt"?"Digite ou cole seu texto aqui...":"Type or paste your text here..."}"></textarea></div>${resultHtml()}`,
  case: () => `<div class="field full"><label for="caseText">${language==="pt"?"Texto":"Text"}</label><textarea id="caseText"></textarea></div><div class="actions">${button(language==="pt"?"Maiúsculas":"Uppercase","primary-button","caseUpper")}${button(language==="pt"?"Minúsculas":"Lowercase","secondary-button","caseLower")}${button(t("copy"),"secondary-button","copyCase")}</div>${resultHtml()}`,
  spaces: () => `<div class="field full"><label for="spaceText">${language==="pt"?"Texto":"Text"}</label><textarea id="spaceText"></textarea></div><div class="actions">${button(language==="pt"?"Remover espaços":"Remove spaces","primary-button","cleanSpaces")}${button(t("copy"),"secondary-button","copySpaces")}</div>${resultHtml()}`,
  hexrgb: () => `<div class="field-grid">${field("HEX","hexInput","text","#9875FF","placeholder=\"#9875FF\"")}</div><div class="actions">${button(t("convert"))}</div><div class="color-preview" id="hexPreview"></div>${resultHtml()}`,
  rgbhex: () => `<div class="field-grid">${field("R","rgbR","number","152","min=\"0\" max=\"255\"")}${field("G","rgbG","number","117","min=\"0\" max=\"255\"")}${field("B","rgbB","number","255","min=\"0\" max=\"255\"")}</div><div class="actions">${button(t("convert"))}</div><div class="color-preview" id="rgbPreview"></div>${resultHtml()}`,
  preview: () => `<div class="field-grid">${field("HEX","previewInput","text","#9875FF","placeholder=\"#9875FF\"")}</div><div class="color-preview" id="colorPreview"></div>${resultHtml()}`,
  randomnumber: () => `<div class="field-grid">${field(language==="pt"?"Mínimo":"Minimum","randomMin","number","1")}${field(language==="pt"?"Máximo":"Maximum","randomMax","number","100")}</div><div class="actions">${button(language==="pt"?"Gerar número":"Generate number")}</div>${resultHtml()}`,
  randomname: () => `<div class="actions">${button(language==="pt"?"Gerar nome":"Generate name")}</div>${resultHtml()}`,
  unit: () => `<div class="field-grid"><div class="field"><label>${language==="pt"?"Tipo":"Type"}</label><select id="unitType"><option value="length">${language==="pt"?"Comprimento":"Length"}</option><option value="weight">${language==="pt"?"Peso":"Weight"}</option><option value="temperature">${language==="pt"?"Temperatura":"Temperature"}</option></select></div>${field(language==="pt"?"Valor":"Value","unitValue","number","1")}</div><div class="field-grid" style="margin-top:14px"><div class="field"><label>${language==="pt"?"De":"From"}</label><select id="unitFrom"></select></div><div class="field"><label>${language==="pt"?"Para":"To"}</label><select id="unitTo"></select></div></div><div class="actions">${button(t("convert"))}</div>${resultHtml()}`,
  stopwatch: () => `<div class="stopwatch" id="stopwatch">00:00:00.0</div><div class="actions" style="justify-content:center">${button(language==="pt"?"Iniciar":"Start","primary-button","stopStart")}${button(language==="pt"?"Zerar":"Reset","secondary-button","stopReset")}</div>${resultHtml("",language==="pt"?"Cronômetro em execução":"Stopwatch running")}`
};

function attachToolEvents(id) {
  attachCopy();
  if (id==="percentage") $(".actions button").addEventListener("click", () => {
    if (!isValidNumber("#pctValue") || !isValidNumber("#pctPercent")) return showError();
    showResult(new Intl.NumberFormat(language==="pt"?"pt-BR":"en-US",{maximumFractionDigits:8}).format(numberValue("#pctValue")*(numberValue("#pctPercent")/100)));
  });
  if (id==="average") $(".actions button").addEventListener("click", () => {
    const values=$("#averageValues").value.split(",").map(v=>Number(v.trim())).filter(v=>Number.isFinite(v));
    if (!values.length) return showError();
    showResult(new Intl.NumberFormat(language==="pt"?"pt-BR":"en-US",{maximumFractionDigits:8}).format(values.reduce((a,b)=>a+b,0)/values.length), `${values.length} ${language==="pt"?"valores":"values"}`);
  });
  if (id==="discount") $(".actions button").addEventListener("click", () => {
    if (!isValidNumber("#discountPrice") || !isValidNumber("#discountPercent")) return showError();
    const price=numberValue("#discountPrice"), percent=numberValue("#discountPercent");
    if (percent<0 || percent>100) return showError(language==="pt"?"Informe um desconto entre 0 e 100%.":"Enter a discount between 0 and 100%.");
    const finalPrice=price*(1-percent/100), savings=price-finalPrice;
    showResult(new Intl.NumberFormat(language==="pt"?"pt-BR":"en-US",{style:"currency",currency:language==="pt"?"BRL":"USD"}).format(finalPrice), `${language==="pt"?"Economia":"Savings"}: ${new Intl.NumberFormat(language==="pt"?"pt-BR":"en-US",{style:"currency",currency:language==="pt"?"BRL":"USD"}).format(savings)}`);
  });
  if (id==="wordcount") {
    const update=()=>{ const text=$("#wordText").value.trim(); const words=text ? text.split(/\s+/).length : 0; showResult(`${words} ${language==="pt"?"palavras":"words"}`, `${text.length} ${language==="pt"?"caracteres":"characters"} · ${text ? text.split(/\n/).length : 0} ${language==="pt"?"linhas":"lines"}`,false); };
    $("#wordText").addEventListener("input", update); update();
  }
  if (id==="charcount") {
    const update=()=>{ const text=$("#charText").value; showResult(`${text.length} ${language==="pt"?"caracteres":"characters"}`, `${text.replace(/\s/g,"").length} ${language==="pt"?"sem espaços":"without spaces"}`,false); };
    $("#charText").addEventListener("input", update); update();
  }
  if (id==="case") {
    $("#caseUpper").addEventListener("click",()=>{ $("#caseText").value=$("#caseText").value.toUpperCase(); showResult($("#caseText").value); });
    $("#caseLower").addEventListener("click",()=>{ $("#caseText").value=$("#caseText").value.toLowerCase(); showResult($("#caseText").value); });
    $("#copyCase").addEventListener("click",()=>copyText($("#caseText").value));
  }
  if (id==="spaces") {
    $("#cleanSpaces").addEventListener("click",()=>{ const clean=$("#spaceText").value.replace(/[ \t]+/g," ").replace(/ *\n */g,"\n").replace(/\n{3,}/g,"\n\n").trim(); $("#spaceText").value=clean; showResult(clean); });
    $("#copySpaces").addEventListener("click",()=>copyText($("#spaceText").value));
  }
  if (id==="hexrgb") $(".actions button").addEventListener("click",()=> {
    const hex=$("#hexInput").value.trim().replace("#","");
    if (!/^(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) return showError(language==="pt"?"Informe um HEX válido, como #9875FF.":"Enter a valid HEX, such as #9875FF.");
    const full=hex.length===3?hex.split("").map(v=>v+v).join(""):hex;
    const r=parseInt(full.slice(0,2),16),g=parseInt(full.slice(2,4),16),b=parseInt(full.slice(4,6),16);
    $("#hexPreview").style.background=`#${full}`;
    showResult(`rgb(${r}, ${g}, ${b})`);
  });
  if (id==="rgbhex") $(".actions button").addEventListener("click",()=> {
    const vals=["#rgbR","#rgbG","#rgbB"].map(numberValue);
    if (vals.some(v=>!Number.isFinite(v)||v<0||v>255)) return showError(language==="pt"?"Use valores entre 0 e 255.":"Use values between 0 and 255.");
    const hex="#"+vals.map(v=>Math.round(v).toString(16).padStart(2,"0")).join("").toUpperCase();
    $("#rgbPreview").style.background=hex;
    showResult(hex);
  });
  if (id==="preview") {
    const update=()=>{ const hex=$("#previewInput").value.trim(); if(/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)){ $("#colorPreview").style.background=hex; showResult(hex,"",false); } else $("#errorMessage").textContent=language==="pt"?"Informe um HEX válido.":"Enter a valid HEX."; };
    $("#previewInput").addEventListener("input",update); update();
  }
  if (id==="randomnumber") $(".actions button").addEventListener("click",()=> {
    const min=numberValue("#randomMin"),max=numberValue("#randomMax");
    if (!Number.isInteger(min)||!Number.isInteger(max)||min>max) return showError(language==="pt"?"O mínimo deve ser menor ou igual ao máximo.":"Minimum must be less than or equal to maximum.");
    showResult(String(Math.floor(Math.random()*(max-min+1))+min));
  });
  if (id==="randomname") $(".actions button").addEventListener("click",()=> {
    const pt=["Aurora","Theo","Luna","Nicolas","Maya","Caio","Bella","Davi","Helena","Rafael"];
    const en=["Sophia","James","Emma","Oliver","Maya","Liam","Chloe","Noah","Ava","Ethan"];
    const names=language==="pt"?pt:en;
    showResult(names[Math.floor(Math.random()*names.length)]);
  });
  if (id==="unit") {
    const unitSets={
      length:{m:1,km:1000,cm:.01,mm:.001,mi:1609.344,ft:.3048,in:.0254},
      weight:{g:1,kg:1000,mg:.001,lb:453.59237,oz:28.349523125},
      temperature:{c:"c",f:"f",k:"k"}
    };
    const labels={m:"m",km:"km",cm:"cm",mm:"mm",mi:"mi",ft:"ft",in:"in",g:"g",kg:"kg",mg:"mg",lb:"lb",oz:"oz",c:"°C",f:"°F",k:"K"};
    function updateUnits(){ const type=$("#unitType").value; const units=Object.keys(unitSets[type]); $("#unitFrom").innerHTML=units.map(v=>`<option value="${v}">${labels[v]}</option>`).join(""); $("#unitTo").innerHTML=units.map(v=>`<option value="${v}" ${v===units[1]?"selected":""}>${labels[v]}</option>`).join(""); }
    updateUnits(); $("#unitType").addEventListener("change",updateUnits);
    $(".actions button").addEventListener("click",()=> {
      if (!isValidNumber("#unitValue")) return showError();
      const type=$("#unitType").value,value=numberValue("#unitValue"),from=$("#unitFrom").value,to=$("#unitTo").value;
      let converted;
      if(type==="temperature"){
        let celsius=value;
        if(from==="f") celsius=(value-32)*5/9;
        if(from==="k") celsius=value-273.15;
        converted=to==="f"?celsius*9/5+32:to==="k"?celsius+273.15:celsius;
      }else converted=value*unitSets[type][from]/unitSets[type][to];
      showResult(new Intl.NumberFormat(language==="pt"?"pt-BR":"en-US",{maximumFractionDigits:8}).format(converted)+" "+labels[to]);
    });
  }
  if (id==="stopwatch") {
    let elapsed=0,startTime=0,running=false,timer=null;
    const display=$("#stopwatch");
    function render(){ const total=elapsed+(running?performance.now()-startTime:0); const ms=Math.floor(total%1000/100),seconds=Math.floor(total/1000)%60,minutes=Math.floor(total/60000)%60,hours=Math.floor(total/3600000); display.textContent=`${String(hours).padStart(2,"0")}:${String(minutes).padStart(2,"0")}:${String(seconds).padStart(2,"0")}.${ms}`; }
    $("#stopStart").addEventListener("click",()=>{ if(running){ elapsed+=performance.now()-startTime; running=false; clearInterval(timer); $("#stopStart").textContent=language==="pt"?"Iniciar":"Start"; }else{ running=true; startTime=performance.now(); timer=setInterval(render,50); $("#stopStart").textContent=language==="pt"?"Parar":"Stop"; } render(); });
    $("#stopReset").addEventListener("click",()=>{ running=false; elapsed=0; clearInterval(timer); $("#stopStart").textContent=language==="pt"?"Iniciar":"Start"; render(); });
  }
}

$("#languageToggle").addEventListener("click", () => applyLanguage(language==="pt"?"en":"pt"));
$("#soundToggle").addEventListener("click", toggleSounds);
$("#menuToggle").addEventListener("click", () => {
  const open=$("#mobileNav").classList.toggle("open");
  $("#menuToggle").setAttribute("aria-expanded", String(open));
});
$("#mobileNav").querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>$("#mobileNav").classList.remove("open")));
search.addEventListener("input", renderTools);
$("#clearSearch").addEventListener("click", () => { search.value=""; renderTools(); search.focus(); });
document.addEventListener("keydown", e => { if(e.key==="/" && !dialog.open && document.activeElement!==search){ e.preventDefault(); search.focus(); } });
$("#closeDialog").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", e => { if(e.target===dialog) dialog.close(); });
$("#year").textContent = new Date().getFullYear();
applyLanguage("pt");
