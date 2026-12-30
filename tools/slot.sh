#!/bin/bash
# runs a browser test when one of 2 places is free: bash /home/claude/slot.sh <command...>
while true; do for i in 1 2; do exec 9>/tmp/slot$i; if flock -n 9; then "$@"; exit $?; fi; done; sleep 4; done
