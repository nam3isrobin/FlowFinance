import re

with open('styles.css', 'r') as f:
    content = f.read()

# Replace fonts
content = content.replace('"DM Sans"', '"Inter"')
content = content.replace('Manrope', 'Outfit')

# Replace root variables
root_pattern = r':root\s*\{[^}]+\}'
new_root = """:root {
  --bg: #0d0405;
  --bg-soft: #1a080a;
  --text: #FCF2F4;
  --muted: #b39a9e;
  --glass: rgba(13, 4, 5, 0.58);
  --glass-strong: rgba(13, 4, 5, 0.78);
  --border: rgba(255, 225, 230, 0.12);
  --border-bright: rgba(255, 225, 230, 0.22);
  --primary: #ff3b5c;
  --secondary: #fb7185;
  --tertiary: #ff7675;
  --emerald: #10B981;
  --amber: #F59E0B;
  --shadow: 0 24px 70px rgba(0, 0, 0, 0.45);
}"""
content = re.sub(root_pattern, new_root, content, count=1)

# Floating luxury pill header
# Replace .topbar styles
topbar_pattern = r'\.topbar\s*\{[^}]+\}'
new_topbar = """.topbar {
  position: sticky;
  top: 16px;
  z-index: 60;
  background: rgba(13, 4, 5, 0.4);
  border: 1px solid rgba(255, 225, 230, 0.12);
  border-radius: 9999px;
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  transition: background 0.4s cubic-bezier(0.16, 1, 0.3, 1), 
              border-color 0.4s cubic-bezier(0.16, 1, 0.3, 1), 
              box-shadow 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  width: calc(100% - 40px);
  max-width: 1180px;
  margin: 16px auto 0;
}"""
content = re.sub(topbar_pattern, new_topbar, content)

# Adjust .topbar.scrolled
topbar_scrolled_pattern = r'\.topbar\.scrolled\s*\{[^}]+\}'
new_topbar_scrolled = """.topbar.scrolled {
  background: rgba(13, 4, 5, 0.78);
  border: 1px solid rgba(255, 225, 230, 0.22);
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.25);
}"""
content = re.sub(topbar_scrolled_pattern, new_topbar_scrolled, content)

# Remove border-bottom from old topbar styles if needed
# We replaced the whole block, so it's fine.

# Add tabular-nums
tabular_css = """
.hero-value, .breakdown strong, .value-input input, .value-input .prefix, .value-input > span, .range-limits span {
  font-variant-numeric: tabular-nums;
}
"""
content += tabular_css

with open('styles.css', 'w') as f:
    f.write(content)
