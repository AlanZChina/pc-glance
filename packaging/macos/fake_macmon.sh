#!/bin/bash
# For the test on GitHub's Mac only (a virtual machine has no temperatures): the lines a real MacBook Pro would give.
while true; do
  c=$((RANDOM % 9 + 55)); g=$((RANDOM % 6 + 47)); r=$((RANDOM % 200 + 2300))
  echo "{\"temp\":{\"cpu_temp_avg\":$c.4,\"gpu_temp_avg\":$g.1},\"fans\":[{\"name\":\"fan0\",\"rpm\":$r,\"max_rpm\":5800},{\"name\":\"fan1\",\"rpm\":$((r+140)),\"max_rpm\":6200}],\"cpu_tiers\":[{\"label\":\"E\",\"freq_mhz\":1380,\"cores\":[{}]},{\"label\":\"P\",\"freq_mhz\":3120,\"cores\":[{}]}],\"gpu_freq_mhz\":712,\"cpu_power\":7.42,\"gpu_power\":2.31}" || exit
  sleep 1
done
