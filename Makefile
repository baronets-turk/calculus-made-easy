PORT ?= 8767
URL := http://127.0.0.1:$(PORT)/

.PHONY: help build verify convert dev serve stop restart open pdf pdf-ru site publish-pdf

help:
	@echo "make dev       build, serve at $(URL), rebuild and reload the page on every change"
	@echo "make stop      stop the server"
	@echo "make restart   stop, then dev"
	@echo "make open      open the book in the browser"
	@echo "make build     build index.html once"
	@echo "make verify    check LaTeX, text coverage, figure refs, answers"
	@echo "make pdf       export build/calculus-made-easy.pdf"
	@echo "make pdf-ru    export the Russian book, build/calculus-made-easy.ru.pdf"
	@echo "make site      build, then prerender one page per chapter and language (en/, ru/), assets/, sitemap.xml"
	@echo "make publish-pdf export both PDFs and upload them to the GitHub release the site links to"
	@echo "make convert  re-convert the downloaded text into text/en/"

build:
	node tools/build.mjs

verify:
	node tools/verify.mjs

convert:
	node tools/convert.mjs

dev: build
	@if curl -s -o /dev/null $(URL); then echo "Already running at $(URL)"; exit 0; fi; \
	PORT=$(PORT) node tools/serve.mjs

serve: dev

stop:
	@pid=$$(lsof -ti tcp:$(PORT) -sTCP:LISTEN | head -1); \
	if [ -n "$$pid" ]; then kill $$pid && echo "Stopped server on port $(PORT)"; else echo "Nothing is running on port $(PORT)"; fi

restart: stop dev

open:
	open $(URL)

pdf: build
	@mkdir -p build
	node tools/pdf.mjs build/calculus-made-easy.pdf

pdf-ru: build
	@mkdir -p build
	LANG_BOOK=ru node tools/pdf.mjs build/calculus-made-easy.ru.pdf

site:
	node tools/site.mjs

publish-pdf: pdf pdf-ru
	@gh release view pdf >/dev/null 2>&1 || gh release create pdf --title "The book as PDF" --notes "English and Russian PDFs of the book, rebuilt with every update."
	gh release upload pdf build/calculus-made-easy.pdf build/calculus-made-easy.ru.pdf --clobber
