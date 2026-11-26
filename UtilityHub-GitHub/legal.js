"use strict";

const languageButton = document.querySelector("#legalLanguageToggle");
const languageLabel = document.querySelector("#legalLanguageLabel");
const contentSections = document.querySelectorAll("[data-legal-language]");
let language = "pt";

function setLegalLanguage(nextLanguage) {
  language = nextLanguage;
  document.documentElement.lang = language === "pt" ? "pt-BR" : "en";
  contentSections.forEach(section => {
    section.hidden = section.dataset.legalLanguage !== language;
  });
  document.title = language === "pt"
    ? document.body.dataset.titlePt
    : document.body.dataset.titleEn;
  document.querySelector('meta[name="description"]').content = language === "pt"
    ? document.body.dataset.descriptionPt
    : document.body.dataset.descriptionEn;
  languageLabel.textContent = language === "pt" ? "EN" : "PT";
  languageButton.setAttribute(
    "aria-label",
    language === "pt" ? "Switch to English" : "Mudar para português"
  );
}

languageButton.addEventListener("click", () => {
  setLegalLanguage(language === "pt" ? "en" : "pt");
});

setLegalLanguage("pt");
