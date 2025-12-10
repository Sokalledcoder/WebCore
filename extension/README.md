# WebCore Chrome Extension

Quick capture links, text, and images to WebCore directly from your browser.

## Installation

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" in the top right
3. Click "Load unpacked"
4. Select this `extension` folder

## Usage

### Popup (Click icon or Ctrl+Shift+W)
- Click the WebCore icon in your toolbar
- The current page URL and title are pre-filled
- Add an optional note
- Select a subject (optional)
- Click "Capture" or press Ctrl+Enter

### Context Menu (Right-click)
- Right-click on any link → "Capture Link to WebCore"
- Select text, right-click → "Capture to WebCore"
- Right-click on any image → "Capture Image to WebCore"
- Right-click on any page → "Capture Page to WebCore"

## Configuration

Click the ⚙️ icon in the popup to configure:
- **Server URL**: The URL of your WebCore instance (default: `http://localhost:3000`)

## Icons

You need to add icon files to the `icons` folder:
- `icon16.png` (16x16)
- `icon32.png` (32x32)
- `icon48.png` (48x48)
- `icon128.png` (128x128)

You can create simple icons using any image editor or use the following command if you have ImageMagick:

```bash
# Create simple gradient icons
for size in 16 32 48 128; do
  convert -size ${size}x${size} gradient:blue-purple icons/icon${size}.png
done
```

Or create them manually with a blue/purple gradient square.

## Development

The extension uses Manifest V3 and includes:
- `manifest.json` - Extension configuration
- `popup.html` - Popup UI
- `popup.js` - Popup logic
- `background.js` - Context menu and background tasks
