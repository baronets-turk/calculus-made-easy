PORT ?= 8767
URL := http://127.0.0.1:$(PORT)/

.PHONY: build verify convert serve stop pdf

build:
	node tools/build.mjs

verify:
	node tools/verify.mjs

convert:
	node tools/convert.mjs

serve: build
	@if curl -s -o /dev/null $(URL); then echo "Already running at $(URL)"; exit 0; fi; \
	echo "Serving at $(URL)  (Ctrl+C to stop)"; \
	python3 -I -m http.server $(PORT) --bind 127.0.0.1 --directory .

stop:
	@pid=$$(lsof -ti tcp:$(PORT) -sTCP:LISTEN | head -1); \
	if [ -n "$$pid" ]; then kill $$pid && echo "Stopped server on port $(PORT)"; else echo "Nothing is running on port $(PORT)"; fi

pdf: build
	@mkdir -p build
	node tools/pdf.mjs build/calculus-made-easy.pdf
