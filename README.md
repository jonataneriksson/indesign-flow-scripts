# InDesign Flow Scripts

A collection of Adobe InDesign scripts for creating dynamic text and image layouts with wave-like scaling effects.

## Scripts

### 1. SplitSentencesToFrames.jsx

Splits text from a selected text frame into separate text frames, with each word getting its own frame.

**Features:**
- Splits text by space characters (word-by-word)
- Automatically fits each frame to word size
- Preserves all text formatting (font, size, color, leading, tracking, etc.)
- Copies frame formatting (background, stroke, corners, insets)
- Zero spacing between frames
- Keeps all frames on the same page

**Layout Options:**
- Stack Vertically
- Keep Same Position (overlapping)
- Horizontal Row

**Usage:**
1. Select a text frame in InDesign
2. Run the script
3. Choose your layout preference
4. Script creates separate frames for each word

---

### 2. SplitWordsWithWaveScale.jsx

Splits text into separate word frames with wave-like scaling effects, creating dynamic typography.

**Features:**
- All features from SplitSentencesToFrames.jsx, plus:
- Wave pattern scaling that repeats across words
- Scales both text size and leading proportionally
- Creates rhythmic size variations

**Wave Patterns:**
- 20%, 40%, 60%, 80%, 100% - Gradual growth
- 30%, 50%, 70%, 90%, 100% - Smoother growth
- 50%, 75%, 100%, 75%, 50% - Symmetrical peak
- 20%, 60%, 100%, 60%, 20% - Sharp peak
- 100%, 80%, 60%, 40%, 20% - Shrinking wave

**Usage:**
1. Select a text frame in InDesign
2. Run the script
3. Choose layout and wave pattern
4. Words are scaled in repeating wave sequences

**Example:**
With "50%, 75%, 100%, 75%, 50%" pattern on 10 words:
- Word 1: 50% size
- Word 2: 75% size
- Word 3: 100% size
- Word 4: 75% size
- Word 5: 50% size
- Word 6: 50% size (pattern repeats)
- And so on...

---

### 3. DuplicateImageWithWaveScale.jsx

Duplicates image frames with wave-like scaling and optional opacity fade effects.

**Features:**
- Duplicates any image frame (rectangle, oval, polygon)
- Scales frames in wave patterns
- Optional opacity fade matching the scale
- Fill frame proportionally for proper image fitting
- Zero spacing between frames
- Keeps all frames on the same page

**Options:**
- **Number of copies:** 2-100
- **Layout:** Horizontal Row, Stack Vertically, Keep Same Position
- **Direction:** Left to Right / Top to Bottom, or Right to Left / Bottom to Top
- **Wave Patterns:** Same 5 patterns as word script
- **Opacity Fade:** Optional - image opacity matches scale percentage

**Default Settings:**
- 10 copies
- Stack Vertically
- Bottom to Top direction
- 100%, 80%, 60%, 40%, 20% pattern (shrinking wave)

**Usage:**
1. Select an image frame in InDesign
2. Run the script
3. Configure options in dialog
4. Creates duplicates with wave scaling

**Note:** Opacity is applied to the image content, not the frame itself, so frame backgrounds and strokes remain fully visible.

---

## Installation

### Option 1: Direct Installation (Recommended)
1. Download or clone this repository
2. Copy the `.jsx` files to your InDesign Scripts Panel folder:
   - **Mac:** `/Applications/Adobe InDesign [Version]/Scripts/Community/Scripts Panel/Flow/`
     - Or: `~/Library/Preferences/Adobe InDesign/[Version]/[Language]/Scripts/Scripts Panel/Flow/`
   - **Windows:** `C:\Program Files\Adobe\Adobe InDesign [Version]\Scripts\Community\Scripts Panel\Flow\`
     - Or: `C:\Users\[Username]\AppData\Roaming\Adobe\InDesign\[Version]\[Language]\Scripts\Scripts Panel\Flow\`
3. The scripts are already in the correct location: `Scripts Panel/Flow/`
4. Restart InDesign or right-click on Scripts panel and choose "Update Script List"
5. Scripts will appear under Scripts Panel > Flow in Window > Utilities > Scripts

### Option 2: User Scripts Folder
If you prefer to keep scripts in your user directory:
1. Copy the entire `Flow` folder to:
   - **Mac:** `~/Library/Preferences/Adobe InDesign/[Version]/[Language]/Scripts/Scripts Panel/`
   - **Windows:** `C:\Users\[Username]\AppData\Roaming\Adobe\InDesign\[Version]\[Language]\Scripts\Scripts Panel\`
2. Refresh the Scripts panel

## Requirements

- Adobe InDesign CC 2015 or later
- Works with text frames and image frames

## Tips

- **Zero spacing:** All scripts use zero spacing between frames for seamless layouts
- **Undo support:** All operations are wrapped in undo groups for easy reversal
- **Property preservation:** Text and frame formatting is fully preserved
- **Same page:** All generated frames stay on the original frame's page

## License

MIT License - Feel free to use, modify, and distribute.

## Author

Created with Claude Code

## Version History

- **1.0.0** - Initial release
  - SplitSentencesToFrames.jsx - Basic word splitting
  - SplitWordsWithWaveScale.jsx - Word splitting with wave scaling
  - DuplicateImageWithWaveScale.jsx - Image duplication with wave scaling
