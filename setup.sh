#!/usr/bin/env bash
set -euo pipefail

readonly SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
readonly BREWFILE="$SCRIPT_DIR/packages/Brewfile"

function info() {
	printf '==> %s\n' "$1"
}

function install_xcode() {
	if xcode-select -p >/dev/null 2>&1; then
		info "Xcode Command Line Tools already installed"
		return
	fi
	info "Installing Xcode Command Line Tools"
	xcode-select --install
	# The installer runs in a separate window. Wait for it to finish.
	until xcode-select -p >/dev/null 2>&1; do
		sleep 5
	done
}

function install_homebrew() {
	if ! command -v brew >/dev/null 2>&1; then
		info "Installing Homebrew"
		NONINTERACTIVE=1 /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
	else
		info "Homebrew already installed"
	fi
	if [[ -x /opt/homebrew/bin/brew ]]; then
		eval "$(/opt/homebrew/bin/brew shellenv)"
	elif [[ -x /usr/local/bin/brew ]]; then
		eval "$(/usr/local/bin/brew shellenv)"
	fi
}

function install_nvm() {
	export NVM_DIR="$HOME/.nvm"
	mkdir -p "$NVM_DIR"
	if [[ -s "$(brew --prefix)/opt/nvm/nvm.sh" ]]; then
		info "nvm already installed"
	else
		info "Installing nvm"
		brew install nvm
	fi
	# nvm.sh is not written for `set -u`
	set +u
	. "$(brew --prefix)/opt/nvm/nvm.sh"
	if [[ -n "$(nvm ls --no-colors node 2>/dev/null | grep -v 'N/A')" ]]; then
		info "Node already installed with nvm"
		nvm use node >/dev/null
	else
		info "Installing newest Node with nvm"
		nvm install node
	fi
	set -u
}

function install_node() {
	if command -v node >/dev/null 2>&1; then
		info "Node already installed ($(node --version))"
		return
	fi
	info "Installing Node"
	brew install node
}

function install_packages() {
	if brew bundle check --file "$BREWFILE" >/dev/null 2>&1; then
		info "Brewfile packages already installed"
		return
	fi
	info "Installing packages from $BREWFILE"
	brew bundle --file "$BREWFILE"
}

# Copies a file into $HOME. Asks before it replaces an existing file.
function copy_home_file() {
	local from="$SCRIPT_DIR/$1"
	local to="$HOME/$2"
	# Replace old links into the repo with a real file, so cp does not write through them
	if [[ -L "$to" ]]; then
		rm "$to"
		info "Removed link $to"
	fi
	if [[ -e "$to" ]]; then
		if cmp -s "$from" "$to"; then
			info "$to already up to date"
			return
		fi
		local reply=n
		[[ -t 0 ]] && read -r -p "replace $to? [y/N] " reply
		if [[ "$reply" != [yY] ]]; then
			info "Skipped $to"
			return
		fi
	fi
	cp "$from" "$to"
	info "Copied $to"
}

function install_dotfiles() {
	copy_home_file .gitconfig .gitconfig
	copy_home_file zshrc .zshrc
}

function run_dev_setup() {
	info "Running dev-setup"
	node "$SCRIPT_DIR/dev-setup.mjs"
}

install_xcode
install_homebrew
install_nvm
install_node
install_packages
install_dotfiles
run_dev_setup
