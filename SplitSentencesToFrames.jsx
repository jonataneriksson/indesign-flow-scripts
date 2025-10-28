// SplitSentencesToFrames.jsx
// Splits sentences from a selected text frame into separate text frames

(function() {
    // Helper function for trimming strings (ExtendScript doesn't have String.trim)
    function trim(str) {
        return str.replace(/^\s+|\s+$/g, '');
    }
    // Check if InDesign is running and a document is open
    if (app.documents.length === 0) {
        alert("Please open a document first.");
        return;
    }

    var doc = app.activeDocument;

    // Check if a text frame is selected
    if (app.selection.length === 0 || !(app.selection[0] instanceof TextFrame)) {
        alert("Please select a text frame first.");
        return;
    }

    var sourceFrame = app.selection[0];
    var sourceText = sourceFrame.contents;

    if (trim(sourceText) === "") {
        alert("The selected text frame is empty.");
        return;
    }

    // Get the properties of the source frame
    var frameBounds = sourceFrame.geometricBounds; // [y1, x1, y2, x2]
    var frameHeight = frameBounds[2] - frameBounds[0];
    var frameWidth = frameBounds[3] - frameBounds[1];
    var startY = frameBounds[0];
    var startX = frameBounds[1];
    var spacing = 0; // Zero spacing between frames
    var parentPage = sourceFrame.parentPage; // Keep on same page

    // Store all text properties from the first character/paragraph
    var firstPara = sourceFrame.parentStory.paragraphs[0];
    var textProps = {
        appliedFont: firstPara.appliedFont,
        pointSize: firstPara.pointSize,
        fillColor: firstPara.fillColor,
        justification: firstPara.justification,
        leading: firstPara.leading,
        tracking: firstPara.tracking,
        kerningMethod: firstPara.kerningMethod,
        capitalization: firstPara.capitalization,
        position: firstPara.position
    };

    // Store frame properties (background, stroke, etc.) - safely capture properties
    var frameProps = {};

    try {
        frameProps.fillColor = sourceFrame.fillColor;
    } catch (e) {}

    try {
        frameProps.strokeColor = sourceFrame.strokeColor;
        frameProps.strokeWeight = sourceFrame.strokeWeight;
        frameProps.strokeAlignment = sourceFrame.strokeAlignment;
        frameProps.strokeType = sourceFrame.strokeType;
    } catch (e) {}

    try {
        frameProps.overprintStroke = sourceFrame.overprintStroke;
        frameProps.overprintFill = sourceFrame.overprintFill;
    } catch (e) {}

    try {
        frameProps.topLeftCornerOption = sourceFrame.topLeftCornerOption;
        frameProps.topRightCornerOption = sourceFrame.topRightCornerOption;
        frameProps.bottomLeftCornerOption = sourceFrame.bottomLeftCornerOption;
        frameProps.bottomRightCornerOption = sourceFrame.bottomRightCornerOption;
        frameProps.topLeftCornerRadius = sourceFrame.topLeftCornerRadius;
        frameProps.topRightCornerRadius = sourceFrame.topRightCornerRadius;
        frameProps.bottomLeftCornerRadius = sourceFrame.bottomLeftCornerRadius;
        frameProps.bottomRightCornerRadius = sourceFrame.bottomRightCornerRadius;
    } catch (e) {}

    try {
        frameProps.insetSpacing = [
            sourceFrame.textFramePreferences.insetSpacing[0],
            sourceFrame.textFramePreferences.insetSpacing[1],
            sourceFrame.textFramePreferences.insetSpacing[2],
            sourceFrame.textFramePreferences.insetSpacing[3]
        ];
        frameProps.verticalJustification = sourceFrame.textFramePreferences.verticalJustification;
        frameProps.firstBaselineOffset = sourceFrame.textFramePreferences.firstBaselineOffset;
    } catch (e) {}

    // Split text by space characters (each word becomes separate)
    var sentences = sourceText.split(/\s+/);

    // Clean up sentences (trim whitespace and remove empty strings)
    var cleanedSentences = [];
    for (var i = 0; i < sentences.length; i++) {
        var trimmed = trim(sentences[i]);
        if (trimmed !== "") {
            cleanedSentences.push(trimmed);
        }
    }
    sentences = cleanedSentences;

    // Ask user for layout preference
    var layoutDialog = app.dialogs.add({name: "Split Words Options"});
    with (layoutDialog.dialogColumns.add()) {
        with (dialogRows.add()) {
            staticTexts.add({staticLabel: "Layout:"});
        }
        with (dialogRows.add()) {
            var layoutGroup = radiobuttonGroups.add();
            with (layoutGroup) {
                radiobuttonControls.add({staticLabel: "Stack Vertically", checkedState: true});
                radiobuttonControls.add({staticLabel: "Keep Same Position"});
                radiobuttonControls.add({staticLabel: "Horizontal Row"});
            }
        }
        with (dialogRows.add()) {
            staticTexts.add({staticLabel: "Found " + sentences.length + " word(s)"});
        }
    }

    var result = layoutDialog.show();

    if (result === false) {
        layoutDialog.destroy();
        return;
    }

    var layoutChoice = layoutGroup.selectedButton;
    layoutDialog.destroy();

    // Start undo group
    app.doScript(function() {
        var currentY = startY;
        var currentX = startX;
        var newFrames = [];

        // Create a text frame for each sentence
        for (var i = 0; i < sentences.length; i++) {
            var newFrame;

            // Create frame at temporary position first
            newFrame = parentPage.textFrames.add({
                geometricBounds: [0, 0, frameHeight, frameWidth],
                contents: sentences[i]
            });

            // Apply frame properties (background, stroke, corners, etc.)
            if (frameProps.fillColor) {
                try { newFrame.fillColor = frameProps.fillColor; } catch (e) {}
            }

            if (frameProps.strokeColor) {
                try { newFrame.strokeColor = frameProps.strokeColor; } catch (e) {}
            }
            if (frameProps.strokeWeight) {
                try { newFrame.strokeWeight = frameProps.strokeWeight; } catch (e) {}
            }
            if (frameProps.strokeAlignment) {
                try { newFrame.strokeAlignment = frameProps.strokeAlignment; } catch (e) {}
            }
            if (frameProps.strokeType) {
                try { newFrame.strokeType = frameProps.strokeType; } catch (e) {}
            }

            if (frameProps.overprintStroke !== undefined) {
                try { newFrame.overprintStroke = frameProps.overprintStroke; } catch (e) {}
            }
            if (frameProps.overprintFill !== undefined) {
                try { newFrame.overprintFill = frameProps.overprintFill; } catch (e) {}
            }

            if (frameProps.topLeftCornerOption) {
                try { newFrame.topLeftCornerOption = frameProps.topLeftCornerOption; } catch (e) {}
            }
            if (frameProps.topRightCornerOption) {
                try { newFrame.topRightCornerOption = frameProps.topRightCornerOption; } catch (e) {}
            }
            if (frameProps.bottomLeftCornerOption) {
                try { newFrame.bottomLeftCornerOption = frameProps.bottomLeftCornerOption; } catch (e) {}
            }
            if (frameProps.bottomRightCornerOption) {
                try { newFrame.bottomRightCornerOption = frameProps.bottomRightCornerOption; } catch (e) {}
            }
            if (frameProps.topLeftCornerRadius !== undefined) {
                try { newFrame.topLeftCornerRadius = frameProps.topLeftCornerRadius; } catch (e) {}
            }
            if (frameProps.topRightCornerRadius !== undefined) {
                try { newFrame.topRightCornerRadius = frameProps.topRightCornerRadius; } catch (e) {}
            }
            if (frameProps.bottomLeftCornerRadius !== undefined) {
                try { newFrame.bottomLeftCornerRadius = frameProps.bottomLeftCornerRadius; } catch (e) {}
            }
            if (frameProps.bottomRightCornerRadius !== undefined) {
                try { newFrame.bottomRightCornerRadius = frameProps.bottomRightCornerRadius; } catch (e) {}
            }

            // Apply text frame preferences (insets, vertical alignment, etc.)
            if (frameProps.insetSpacing) {
                try { newFrame.textFramePreferences.insetSpacing = frameProps.insetSpacing; } catch (e) {}
            }
            if (frameProps.verticalJustification) {
                try { newFrame.textFramePreferences.verticalJustification = frameProps.verticalJustification; } catch (e) {}
            }
            if (frameProps.firstBaselineOffset) {
                try { newFrame.textFramePreferences.firstBaselineOffset = frameProps.firstBaselineOffset; } catch (e) {}
            }

            // Apply all text properties from source
            try {
                var para = newFrame.parentStory.paragraphs[0];
                para.appliedFont = textProps.appliedFont;
                para.pointSize = textProps.pointSize;
                para.fillColor = textProps.fillColor;
                para.justification = textProps.justification;
                para.leading = textProps.leading;
                para.tracking = textProps.tracking;
                para.kerningMethod = textProps.kerningMethod;
                para.capitalization = textProps.capitalization;
                para.position = textProps.position;
            } catch (e) {
                // If property copying fails, continue anyway
            }

            // Fit frame to content to shrink to word length
            try {
                newFrame.fit(FitOptions.FRAME_TO_CONTENT);
            } catch (e) {
                // If fit fails, try alternative method
                try {
                    newFrame.textFramePreferences.autoSizingType = AutoSizingTypeEnum.HEIGHT_AND_WIDTH;
                    newFrame.textFramePreferences.autoSizingReferencePoint = AutoSizingReferenceEnum.TOP_LEFT_POINT;
                } catch (e2) {
                    // If auto-sizing fails, continue with original size
                }
            }

            // Get the actual size after fitting
            var bounds = newFrame.geometricBounds;
            var actualWidth = bounds[3] - bounds[1];
            var actualHeight = bounds[2] - bounds[0];

            // Now position the frame correctly based on layout choice
            if (layoutChoice === 0) {
                // Stack vertically - place at currentY
                newFrame.geometricBounds = [currentY, startX, currentY + actualHeight, startX + actualWidth];
                currentY += actualHeight + spacing;
            } else if (layoutChoice === 1) {
                // Keep same position (overlapping)
                newFrame.geometricBounds = [startY, startX, startY + actualHeight, startX + actualWidth];
            } else {
                // Horizontal row - place at currentX
                newFrame.geometricBounds = [startY, currentX, startY + actualHeight, currentX + actualWidth];
                currentX += actualWidth + spacing;
            }

            newFrames.push(newFrame);
        }

        // Delete the original frame
        sourceFrame.remove();

        // Select all new frames
        app.select(newFrames);

        alert("Successfully created " + sentences.length + " text frame(s).");

    }, ScriptLanguage.JAVASCRIPT, undefined, UndoModes.ENTIRE_SCRIPT, "Split Words to Frames");

})();
