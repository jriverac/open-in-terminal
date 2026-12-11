# Obsidian plugin build / install
#
# Usage:
#   make install                 install npm dependencies
#   make build                   typecheck + production build into dist/
#   make dev                     watch build (inline sourcemaps) into dist/
#   make test                    run jest
#   make deploy VAULT=~/MyVault  build and copy plugin into the vault
#   make dev-deploy VAULT=...    watch build straight into the vault's plugin folder

PLUGIN_ID  := $(shell node -p "require('./manifest.json').id")
DIST       := dist
FILES      := $(DIST)/main.js $(DIST)/manifest.json
VAULT      ?=
PLUGIN_DIR  = $(VAULT)/.obsidian/plugins/$(PLUGIN_ID)

.DEFAULT_GOAL := help
WORK_VAULT := /Users/jrivera/Library/Mobile Documents/iCloud~md~obsidian/Documents/Work

.PHONY: help install build dev test test-watch coverage typecheck deploy dev-deploy deploy-work uninstall clean

help:
	@grep -E '^[a-z-]+:.*##' $(MAKEFILE_LIST) | awk -F':.*## ' '{printf "  %-12s %s\n", $$1, $$2}'

node_modules: package.json
	npm install
	@touch node_modules

install: node_modules ## Install npm dependencies

typecheck: node_modules ## Type-check with tsc
	npx tsc --noEmit

build: node_modules ## Typecheck and produce production build in dist/
	npm run build

dev: node_modules ## Watch build with inline sourcemaps into dist/
	npm run dev

test: node_modules ## Run jest tests
	npx jest

test-watch: node_modules ## Run jest in watch mode
	npx jest --watch

coverage: node_modules ## Run jest with coverage
	npx jest --coverage

check-vault:
	@test -n "$(VAULT)" || (echo "Set VAULT=/path/to/vault" && exit 1)
	@test -d "$(VAULT)/.obsidian" || (echo "$(VAULT) is not an Obsidian vault (.obsidian missing)" && exit 1)

deploy: check-vault build ## Build and install into VAULT (VAULT=/path/to/vault)
	mkdir -p "$(PLUGIN_DIR)"
	cp $(FILES) "$(PLUGIN_DIR)/"
	@echo "Installed $(PLUGIN_ID) -> $(PLUGIN_DIR)"

deploy-work: ## Build and install into the Work vault
	$(MAKE) deploy VAULT="$(WORK_VAULT)"

dev-deploy: check-vault node_modules ## Watch build directly into VAULT's plugin folder
	mkdir -p "$(PLUGIN_DIR)"
	OUT_DIR="$(PLUGIN_DIR)" npx vite build --watch --mode development

uninstall: check-vault ## Remove the plugin from VAULT
	rm -rf "$(PLUGIN_DIR)"

clean: ## Remove build output and coverage
	rm -rf $(DIST) coverage
