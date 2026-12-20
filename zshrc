export ZSH="$HOME/.oh-my-zsh"
source $ZSH/oh-my-zsh.sh

ZSH_THEME="robbyrussell"
zstyle ':omz:update' mode auto
ENABLE_CORRECTION="true"
COMPLETION_WAITING_DOTS="%F{yellow}waiting...%f"

# Homebrew completions must be on FPATH before oh-my-zsh runs compinit
if type brew &>/dev/null; then
    FPATH="$(brew --prefix)/share/zsh/site-functions:${FPATH}"
fi

plugins=(git)

export EDITOR='zed'
export NVM_DIR="$HOME/.nvm"
# Newest installed Node version, so the path never points at a missing version
node_bins=($NVM_DIR/versions/node/*/bin(Nn[-1]))
(( ${#node_bins} )) && export PATH="${node_bins[1]}:$PATH"
unset node_bins
function nvm() {
  unset -f nvm
  . "/opt/homebrew/opt/nvm/nvm.sh" --no-use
  nvm "$@"
}

# pnpm
export PNPM_HOME="$HOME/Library/pnpm"
case ":$PATH:" in
  *":$PNPM_HOME:"*) ;;
  *) export PATH="$PNPM_HOME:$PATH" ;;
esac
# pnpm end

[ -f ~/.fzf.zsh ] && source ~/.fzf.zsh

source /opt/homebrew/share/zsh-autosuggestions/zsh-autosuggestions.zsh
export PATH="$HOME/go/bin:$PATH"

# Pomodoro timer
pomodoro () {
  local label="$1" duration="$2"
  echo "$label ($duration min)"
  timer ${duration}m
  say "$label session done"
}
wo () { pomodoro work "${1:-45}" }
br () { pomodoro break "${1:-10}" }

export PATH="$HOME/.local/bin:$PATH"

# Shell shortcuts
alias ll='ls -al'
alias editgit='code ~/.gitconfig'
alias editzsh='code ~/.zshrc'
alias resource='source ~/.zshrc && echo "Done!"'
alias ios='open /Applications/Xcode.app/Contents/Developer/Applications/Simulator.app'

# n8n
alias n8n-rebuild="$HOME/.config/n8n/n8n-rebuild.sh"
alias n8n-env='cat "$HOME/.config/n8n/.env"'
alias n8n-fe="$HOME/.config/n8n/n8n-fe.sh"
alias n8n-sb="$HOME/.config/n8n/n8n-sb.sh"

n8n_kill() {
  local pids pgids
  pids="$(lsof -tiTCP:5678 -tiTCP:8080 -sTCP:LISTEN)"

  if [[ -z "$pids" ]]; then
    echo "No n8n servers are listening on ports 5678 or 8080."
    return
  fi

  pgids="$(for pid in ${(f)pids}; do ps -o pgid= -p "$pid"; done | tr -d ' ' | sort -u)"
  for pgid in ${(f)pgids}; do
    kill -TERM -- "-$pgid"
  done
}
alias n8n-kill='n8n_kill'
# Added by git-ai installer
export PATH="$HOME/.git-ai/bin:$PATH"

# end n8n
