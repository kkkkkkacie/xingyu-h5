#!/bin/bash
# Build standalone HTML files for all xingyu-h5 tools
set -e

BASE="/Users/test/AI中心/05-项目空间/xingyu-h5/h5"
TOOLS="$BASE/tools"
FORTUNE="$BASE/fortune"
OUTDIR="$BASE/standalone"
CSS_DIR="$BASE/css"
JS_DIR="$BASE/js"
DATE="2026-03-19"

mkdir -p "$OUTDIR"

# Tool definitions: output_file|source_html|tool_name|relative_path_style
# For tools/ files: paths are like ../css/..  and ../js/..
# For fortune: paths are like css/..  and js/..  and /css/..
TOOLS_LIST=(
  "bazi.html|tools/bazi.html|生辰八字|tools"
  "tarot.html|tools/tarot.html|塔罗占卜|tools"
  "meihua.html|tools/meihua.html|梅花易数|tools"
  "ziwei.html|tools/ziwei.html|紫微斗数|tools"
  "astro-chart.html|tools/astro-chart.html|西洋星盘|tools"
  "draw.html|tools/draw.html|抽签|tools"
  "peach.html|tools/peach.html|桃花运势|tools"
  "prayer.html|tools/prayer.html|祈福|tools"
  "calendar.html|tools/calendar.html|黄历|tools"
  "coin.html|tools/coin.html|抛硬币|tools"
  "stardice.html|tools/stardice.html|星骰|tools"
  "fortune.html|fortune/index.html|综合运势|fortune"
)

for entry in "${TOOLS_LIST[@]}"; do
  IFS='|' read -r outfile srcfile toolname pathstyle <<< "$entry"
  
  echo "=== Building $outfile ($toolname) ==="
  
  srcpath="$BASE/$srcfile"
  outpath="$OUTDIR/$outfile"
  
  if [ ! -f "$srcpath" ]; then
    echo "ERROR: Source file not found: $srcpath"
    continue
  fi
  
  # Extract all link[rel=stylesheet] hrefs
  css_hrefs=()
  while IFS= read -r line; do
    href=$(echo "$line" | sed -n 's/.*href="\([^"]*\)".*/\1/p')
    if [ -n "$href" ]; then
      css_hrefs+=("$href")
    fi
  done < <(grep '<link rel="stylesheet"' "$srcpath")
  
  # Extract all script srcs (local only, not CDN)
  js_srcs=()
  while IFS= read -r line; do
    src=$(echo "$line" | sed -n 's/.*src="\([^"]*\)".*/\1/p')
    if [ -n "$src" ] && [[ ! "$src" =~ ^https?:// ]]; then
      js_srcs+=("$src")
    fi
  done < <(grep '<script src=' "$srcpath")
  
  # Extract inline script blocks
  inline_scripts=()
  in_script=false
  script_content=""
  while IFS= read -r line; do
    if [[ "$line" =~ \<script\>$ ]]; then
      in_script=true
      script_content=""
      continue
    fi
    if [[ "$line" =~ \</script\> ]]; then
      if $in_script; then
        inline_scripts+=("$script_content")
      fi
      in_script=false
      continue
    fi
    if $in_script; then
      script_content+="$line"$'\n'
    fi
  done < "$srcpath"
  
  # Extract CDN script tags (keep as-is)
  cdn_scripts=()
  while IFS= read -r line; do
    src=$(echo "$line" | sed -n 's/.*src="\([^"]*\)".*/\1/p')
    if [ -n "$src" ] && [[ "$src" =~ ^https?:// ]]; then
      # Preserve the full tag
      cdn_scripts+=("$line")
    fi
  done < <(grep '<script src=' "$srcpath")
  
  echo "  CSS files: ${#css_hrefs[@]}"
  for h in "${css_hrefs[@]}"; do echo "    $h"; done
  echo "  JS files: ${#js_srcs[@]}"
  for s in "${js_srcs[@]}"; do echo "    $s"; done
  echo "  CDN scripts: ${#cdn_scripts[@]}"
  echo "  Inline scripts: ${#inline_scripts[@]}"
  
  # Resolve file paths
  resolve_path() {
    local href="$1"
    if [[ "$pathstyle" == "fortune" ]]; then
      if [[ "$href" =~ ^/ ]]; then
        # Absolute path like /css/common.css -> resolve from h5/
        echo "$BASE${href}"
      elif [[ "$href" =~ ^css/ ]]; then
        echo "$BASE/$href"
      elif [[ "$href" =~ ^js/ ]]; then
        echo "$BASE/$href"
      else
        echo "$BASE/$href"
      fi
    else
      # tools/ style: ../css/.. or ../js/..
      echo "$(cd "$(dirname "$srcpath")" && pwd)/${href}"
    fi
  }
  
  # Build the output HTML
  {
    echo "<!--"
    echo "  星语 - $toolname"
    echo "  独立版本 | 无需服务器即可运行"
    echo "  生成时间：$DATE"
    echo "-->"
    
    # Read the source HTML, process it
    # Read until </head>
    in_head=false
    css_section=false
    head_done=false
    skip_link=false
    
    # First, collect all CSS content
    css_content=""
    for href in "${css_hrefs[@]}"; do
      resolved=$(resolve_path "$href")
      basename=$(basename "$href")
      if [ -f "$resolved" ]; then
        css_content+="/* === $basename === */"$'\n'
        css_content+=$(cat "$resolved")
        css_content+=$'\n'$'\n'
      else
        echo "  WARNING: CSS file not found: $resolved"
        css_content+="/* === $basename === WARNING: FILE NOT FOUND */"$'\n'
      fi
    done
    
    # Collect all JS content
    js_content=""
    for src in "${js_srcs[@]}"; do
      resolved=$(resolve_path "$src")
      basename=$(basename "$src")
      if [ -f "$resolved" ]; then
        js_content+="/* === $basename === */"$'\n'
        js_content+=$(cat "$resolved")
        js_content+=$'\n'$'\n'
      else
        echo "  WARNING: JS file not found: $resolved"
        js_content+="/* === $basename === WARNING: FILE NOT FOUND */"$'\n'
      fi
    done
    
    # Now build the HTML by processing the source
    # Strategy: read source, skip <link> and <script src=> tags, 
    # inject <style> after </head> opening area, inject <script> before </body>
    
    state="before_head"
    while IFS= read -r line; do
      if [[ "$state" == "before_head" ]]; then
        # Output the line, but skip <link> tags
        if [[ "$line" =~ \<link\ rel=\"stylesheet\" ]]; then
          continue
        fi
        echo "$line"
        if [[ "$line" =~ \<head\> ]]; then
          state="in_head"
        fi
      elif [[ "$state" == "in_head" ]]; then
        if [[ "$line" =~ \<link\ rel=\"stylesheet\" ]]; then
          continue
        fi
        if [[ "$line" =~ \</head\> ]]; then
          # Output CSS and close head
          echo "<style>"
          echo -n "$css_content"
          echo "</style>"
          echo "$line"
          state="body"
        else
          echo "$line"
        fi
      elif [[ "$state" == "body" ]]; then
        # Skip <script src=> for local files
        if [[ "$line" =~ \<script\ src= ]] && [[ ! "$line" =~ ^https?:// ]]; then
          continue
        fi
        # Skip CDN script tags (we'll add them back later)
        if [[ "$line" =~ \<script\ src=\"https?:// ]]; then
          continue
        fi
        # Before </body>, inject all scripts
        if [[ "$line" =~ \</body\> ]]; then
          # Add CDN scripts
          for cdn in "${cdn_scripts[@]}"; do
            echo "$cdn"
          done
          # Add inlined JS
          echo "<script>"
          echo -n "$js_content"
          echo "</script>"
          # Add inline scripts from source
          for is in "${inline_scripts[@]}"; do
            echo "<script>"
            echo -n "$is"
            echo "</script>"
          done
          echo "$line"
        else
          # Fix navigation links
          modified="$line"
          # href="/" -> href="./"
          modified=$(echo "$modified" | sed 's|href="/"|href="./"|g')
          # href="/tools/xxx.html" -> href="./xxx.html"
          modified=$(echo "$modified" | sed 's|href="/tools/\([^"]*\)"|href="./\1"|g')
          # Also fix any other absolute paths that reference tools
          modified=$(echo "$modified" | sed 's|href="/fortune/"|href="./fortune.html"|g')
          modified=$(echo "$modified" | sed 's|href="/fortune/index.html"|href="./fortune.html"|g')
          echo "$modified"
        fi
      fi
    done < "$srcpath"
    
  } > "$outpath"
  
  echo "  Created: $outpath ($(wc -c < "$outpath") bytes)"
done

echo ""
echo "=== Build complete ==="
echo "Output directory: $OUTDIR"
ls -la "$OUTDIR"/*.html
