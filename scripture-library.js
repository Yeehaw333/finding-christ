/* Scripture library for the local Finding Christ reader. */
document.addEventListener("DOMContentLoaded", () => {
  const books = window.FINDING_CHRIST_KJV;
  const bookSelect = document.getElementById("library-book");
  const chapterSelect = document.getElementById("library-chapter");
  const versionSelect = document.getElementById("library-version");
  const form = document.getElementById("library-search-form");
  const queryInput = document.getElementById("library-query");
  const status = document.getElementById("library-status");
  const results = document.getElementById("library-results");
  const reader = document.getElementById("library-reader");

  if (!Array.isArray(books) || books.length === 0) {
    status.textContent = "The KJV text could not be loaded. Check that kjv-data.js is next to the reader file.";
    status.classList.add("library-error");
    return;
  }

  const comparisons = [
    { book: "MAT", chapter: 5, verse: 14, passage: "Matthew 5:14–16", term: "Disciple", dialog: "disciple-dialog" },
    { book: "JOH", chapter: 14, verse: 6, passage: "John 14:6", term: "Salvation", dialog: "salvation-dialog" },
    { book: "EPH", chapter: 2, verse: 8, passage: "Ephesians 2:8–10", term: "Grace", dialog: "grace-dialog" },
    { book: "JAM", chapter: 2, verse: 14, passage: "James 2:14–18", term: "Works", dialog: "works-dialog" },
    { book: "ROM", chapter: 5, verse: 1, passage: "Romans 5:1–2", term: "Justification", dialog: "justification-dialog" }
  ];
  let highlighted = null;
  let hasSelectedPassage = false;

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function currentBook() {
    return books.find(book => book.id === bookSelect.value);
  }

  function chapterNumbers(book) {
    return Object.keys(book.chapters).map(Number).sort((a, b) => a - b);
  }

  function fillChapters(book, selected = 1) {
    chapterSelect.replaceChildren();
    chapterNumbers(book).forEach(number => {
      const option = element("option", String(number));
      option.value = String(number);
      chapterSelect.appendChild(option);
    });
    chapterSelect.value = String(selected);
  }

  function setStatus(message, error = false) {
    status.textContent = message;
    status.classList.toggle("library-error", error);
  }

  function externalLink(book, chapter, version) {
    const reference = `${book.name} ${chapter}`;
    const link = element("a", `Read ${reference} in ${version} on Bible Gateway`, "library-external");
    link.href = "https://www.biblegateway.com/passage/?search=" + encodeURIComponent(reference) + "&version=" + encodeURIComponent(version);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
  }

  function renderReader() {
    const book = currentBook();
    const chapter = Number(chapterSelect.value);
    const version = versionSelect.value;
    reader.replaceChildren();
    if (!book || !book.chapters[String(chapter)]) return;

    reader.appendChild(element("h3", `${book.name} ${chapter} · ${version}`));
    reader.appendChild(chapterNavigation(book, chapter));
    if (version !== "KJV") {
      reader.appendChild(element("p", `${version} is not available to read inside Finding Christ yet. You can read this chapter on Bible Gateway.`));
      reader.appendChild(externalLink(book, chapter, version));
    } else {
      const verses = book.chapters[String(chapter)];
      Object.entries(verses).forEach(([number, text]) => {
        const paragraph = element("p", undefined, "library-verse");
        const verse = Number(number);
        if (highlighted && verse >= highlighted.start && verse <= highlighted.end) paragraph.classList.add("highlight");
        paragraph.appendChild(element("sup", number));
        paragraph.appendChild(document.createTextNode(text));
        reader.appendChild(paragraph);
        comparisons.filter(item => item.book === book.id && item.chapter === chapter && item.verse === verse).forEach(item => {
          const button = element("button", `Explore ${item.term}`, "compare-button");
          button.type = "button";
          button.addEventListener("click", () => document.getElementById(item.dialog).showModal());
          reader.appendChild(button);
        });
      });
      const source = element("a", "KJV text: CrossWire Bible Society and eBible.org", "library-source");
      source.href = "https://ebible.org/bible/details.php?id=eng-kjv2006";
      source.target = "_blank";
      source.rel = "noopener noreferrer";
      reader.appendChild(source);
    }

    const related = comparisons.filter(item => item.book === book.id && item.chapter === chapter);
    if (related.length) {
      const section = element("div", undefined, "library-comparisons");
      section.appendChild(element("h4", "Explore a related term"));
      related.forEach(item => {
        const button = element("button", `${item.passage}: ${item.term}`, "compare-button");
        button.type = "button";
        button.addEventListener("click", () => document.getElementById(item.dialog).showModal());
        section.appendChild(button);
      });
      reader.appendChild(section);
    }

    reader.appendChild(chapterNavigation(book, chapter));
  }

  function chapterNavigation(book, chapter) {
    const chapters = chapterNumbers(book);
    const index = chapters.indexOf(chapter);
    const nav = element("div", undefined, "library-nav");
    const previous = element("button", "Previous chapter");
    previous.type = "button";
    previous.disabled = index <= 0;
    previous.addEventListener("click", () => selectChapter(book, chapters[index - 1]));
    const next = element("button", "Next chapter");
    next.type = "button";
    next.disabled = index >= chapters.length - 1;
    next.addEventListener("click", () => selectChapter(book, chapters[index + 1]));
    nav.append(previous, next);
    return nav;
  }

  function selectChapter(book, chapter, range = null, keepResults = false) {
    hasSelectedPassage = true;
    bookSelect.value = book.id;
    fillChapters(book, chapter);
    highlighted = range;
    if (!keepResults) {
      results.replaceChildren();
      setStatus("");
    }
    renderReader();
    reader.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function normalizeBookName(name) {
    return name.toLowerCase().replace(/[^a-z0-9]/g, "");
  }

  function findBook(name) {
    const normalized = normalizeBookName(name);
    const aliases = { psalm: "PSA", songofsongs: "SOL", songofsolomon: "SOL", revelationsofjohn: "REV" };
    if (aliases[normalized]) return books.find(book => book.id === aliases[normalized]);
    return books.find(book => normalizeBookName(book.name) === normalized || normalizeBookName(book.id) === normalized);
  }

  books.forEach(book => {
    const option = element("option", book.name);
    option.value = book.id;
    bookSelect.appendChild(option);
  });
  fillChapters(books[0]);
  bookSelect.addEventListener("change", () => { hasSelectedPassage = true; fillChapters(currentBook()); highlighted = null; results.replaceChildren(); setStatus(""); renderReader(); });
  chapterSelect.addEventListener("change", () => { hasSelectedPassage = true; highlighted = null; results.replaceChildren(); setStatus(""); renderReader(); });
  versionSelect.addEventListener("change", () => { results.replaceChildren(); setStatus(""); renderReader(); });

  form.addEventListener("submit", event => {
    event.preventDefault();
    const query = queryInput.value.trim();
    if (!query) {
      if (hasSelectedPassage) {
        setStatus("");
        renderReader();
      } else {
        setStatus("Choose a passage or enter a scripture reference or words to search.", true);
      }
      return;
    }
    results.replaceChildren();

    const match = query.match(/^(.+?)\s+(\d+)(?::(\d+)(?:\s*[-–]\s*(\d+))?)?$/);
    if (match) {
      const book = findBook(match[1]);
      const chapter = Number(match[2]);
      if (!book) { setStatus("Book not recognized. Try a full name, such as John 3:16.", true); return; }
      const verses = book.chapters[String(chapter)];
      if (!verses) { setStatus(`${book.name} does not have chapter ${chapter}.`, true); return; }
      if (match[3]) {
        const start = Number(match[3]);
        const end = match[4] ? Number(match[4]) : start;
        if (end < start || !verses[String(start)] || !verses[String(end)]) {
          setStatus("That verse or range is not available in this chapter.", true);
          return;
        }
        selectChapter(book, chapter, { start, end });
      } else {
        selectChapter(book, chapter);
      }
      return;
    }

    const needle = query.toLocaleLowerCase();
    const matches = [];
    let count = 0;
    books.forEach(book => Object.entries(book.chapters).forEach(([chapter, verses]) => Object.entries(verses).forEach(([number, text]) => {
      if (text.toLocaleLowerCase().includes(needle)) {
        count++;
        if (matches.length < 50) matches.push({ book, chapter: Number(chapter), number: Number(number), text });
      }
    })));
    if (!count) { setStatus("No matching KJV verses found. Try different words or a reference such as John 3:16."); return; }
    setStatus(`${count} matching KJV verse${count === 1 ? "" : "s"}${count > 50 ? "; showing the first 50" : ""}.`);
    const list = element("ol");
    matches.forEach(matchItem => {
      const li = element("li");
      const button = element("button", `${matchItem.book.name} ${matchItem.chapter}:${matchItem.number} — ${matchItem.text}`);
      button.type = "button";
      button.addEventListener("click", () => {
        versionSelect.value = "KJV";
        selectChapter(matchItem.book, matchItem.chapter, { start: matchItem.number, end: matchItem.number }, true);
      });
      li.appendChild(button);
      list.appendChild(li);
    });
    results.appendChild(list);
  });

  renderReader();
});
