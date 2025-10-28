// DuplicateImageWithWaveScale.jsx
// Duplicates an image frame multiple times with wave-like scaling and optional opacity fade

(function() {
    // Check if InDesign is running and a document is open
    if (app.documents.length === 0) {
        alert("Please open a document first.");
        return;
    }

    var doc = app.activeDocument;

    // Check if a frame is selected
    if (app.selection.length === 0 || !(app.selection[0] instanceof Rectangle || app.selection[0] instanceof Oval || app.selection[0] instanceof Polygon)) {
        alert("Please select an image frame first.");
        return;
    }

    var sourceFrame = app.selection[0];

    // Get the properties of the source frame
    var frameBounds = sourceFrame.geometricBounds; // [y1, x1, y2, x2]
    var frameHeight = frameBounds[2] - frameBounds[0];
    var frameWidth = frameBounds[3] - frameBounds[1];
    var startY = frameBounds[0];
    var startX = frameBounds[1];
    var spacing = 0; // Zero spacing between frames
    var parentPage = sourceFrame.parentPage; // Keep on same page

    // Ask user for options
    var optionsDialog = app.dialogs.add({name: "Duplicate Image with Wave Scale"});
    var numberOfCopies, layoutGroup, directionGroup, waveGroup, applyOpacity;

    with (optionsDialog.dialogColumns.add()) {
        with (dialogRows.add()) {
            staticTexts.add({staticLabel: "Number of copies:"});
            numberOfCopies = integerEditboxes.add({editValue: 10, minValue: 2, maxValue: 100});
        }
        with (dialogRows.add()) {
            staticTexts.add({staticLabel: ""});
        }
        with (dialogRows.add()) {
            staticTexts.add({staticLabel: "Layout:"});
        }
        with (dialogRows.add()) {
            layoutGroup = radiobuttonGroups.add();
            with (layoutGroup) {
                radiobuttonControls.add({staticLabel: "Horizontal Row"});
                radiobuttonControls.add({staticLabel: "Stack Vertically", checkedState: true});
                radiobuttonControls.add({staticLabel: "Keep Same Position"});
            }
        }
        with (dialogRows.add()) {
            staticTexts.add({staticLabel: ""});
        }
        with (dialogRows.add()) {
            staticTexts.add({staticLabel: "Direction:"});
        }
        with (dialogRows.add()) {
            directionGroup = radiobuttonGroups.add();
            with (directionGroup) {
                radiobuttonControls.add({staticLabel: "Left to Right / Top to Bottom"});
                radiobuttonControls.add({staticLabel: "Right to Left / Bottom to Top", checkedState: true});
            }
        }
        with (dialogRows.add()) {
            staticTexts.add({staticLabel: ""});
        }
        with (dialogRows.add()) {
            staticTexts.add({staticLabel: "Wave Pattern (scale percentages):"});
        }
        with (dialogRows.add()) {
            waveGroup = radiobuttonGroups.add();
            with (waveGroup) {
                radiobuttonControls.add({staticLabel: "20%, 40%, 60%, 80%, 100%"});
                radiobuttonControls.add({staticLabel: "30%, 50%, 70%, 90%, 100%"});
                radiobuttonControls.add({staticLabel: "50%, 75%, 100%, 75%, 50%"});
                radiobuttonControls.add({staticLabel: "20%, 60%, 100%, 60%, 20%"});
                radiobuttonControls.add({staticLabel: "100%, 80%, 60%, 40%, 20%", checkedState: true});
            }
        }
        with (dialogRows.add()) {
            staticTexts.add({staticLabel: ""});
        }
        with (dialogRows.add()) {
            applyOpacity = checkboxControls.add({staticLabel: "Apply opacity fade (matches scale)", checkedState: false});
        }
    }

    var result = optionsDialog.show();

    if (result === false) {
        optionsDialog.destroy();
        return;
    }

    var copies = numberOfCopies.editValue;
    var layoutChoice = layoutGroup.selectedButton;
    var directionChoice = directionGroup.selectedButton;
    var waveChoice = waveGroup.selectedButton;
    var useOpacity = applyOpacity.checkedState;
    optionsDialog.destroy();

    // Define wave patterns (scale multipliers)
    var wavePatterns = [
        [0.20, 0.40, 0.60, 0.80, 1.00],  // Pattern 0: Growing wave
        [0.30, 0.50, 0.70, 0.90, 1.00],  // Pattern 1: Smoother growth
        [0.50, 0.75, 1.00, 0.75, 0.50],  // Pattern 2: Peak in middle
        [0.20, 0.60, 1.00, 0.60, 0.20],  // Pattern 3: Sharp peak
        [1.00, 0.80, 0.60, 0.40, 0.20]   // Pattern 4: Shrinking wave
    ];

    var selectedPattern = wavePatterns[waveChoice];

    // Start undo group
    app.doScript(function() {
        var currentY = startY;
        var currentX = startX;
        var newFrames = [];

        // Calculate total dimensions if we need to start from the opposite end
        var totalWidth = 0;
        var totalHeight = 0;
        if (directionChoice === 1) {
            // Calculate total dimensions for reverse direction
            for (var j = 0; j < copies; j++) {
                var tempScale = selectedPattern[j % selectedPattern.length];
                if (layoutChoice === 0) {
                    totalWidth += frameWidth * tempScale;
                } else if (layoutChoice === 1) {
                    totalHeight += frameHeight * tempScale;
                }
            }
            // Start from opposite end
            if (layoutChoice === 0) {
                currentX = startX + totalWidth;
            } else if (layoutChoice === 1) {
                currentY = startY + totalHeight;
            }
        }

        // Create copies
        for (var i = 0; i < copies; i++) {
            var newFrame;

            // Calculate scale for this copy based on wave pattern
            var scaleMultiplier = selectedPattern[i % selectedPattern.length];

            // Duplicate the source frame
            newFrame = sourceFrame.duplicate();

            // Get center point of the frame for scaling
            var bounds = newFrame.geometricBounds;
            var centerY = (bounds[0] + bounds[2]) / 2;
            var centerX = (bounds[1] + bounds[3]) / 2;

            // Calculate the new scaled dimensions
            var scaledWidth = frameWidth * scaleMultiplier;
            var scaledHeight = frameHeight * scaleMultiplier;

            // Resize the frame to the new dimensions (centered on original position)
            var newTop = centerY - (scaledHeight / 2);
            var newLeft = centerX - (scaledWidth / 2);
            newFrame.geometricBounds = [newTop, newLeft, newTop + scaledHeight, newLeft + scaledWidth];

            // Fill frame proportionally with the image
            try {
                if (newFrame.allGraphics.length > 0) {
                    // Use Fill Frame Proportionally to scale image to fill the frame
                    newFrame.fit(FitOptions.FILL_PROPORTIONALLY);
                }
            } catch (e) {
                // If fit fails, continue anyway
            }

            // Apply opacity to the image inside (not the frame) if requested
            if (useOpacity) {
                try {
                    if (newFrame.allGraphics.length > 0) {
                        // Set opacity on the image/graphic inside the frame
                        newFrame.allGraphics[0].transparencySettings.blendingSettings.opacity = scaleMultiplier * 100;
                    }
                } catch (e) {
                    // If opacity fails, continue anyway
                }
            }

            // Position the frame based on layout choice and direction
            if (layoutChoice === 0) {
                // Horizontal row
                if (directionChoice === 0) {
                    // Left to right
                    newFrame.geometricBounds = [startY, currentX, startY + scaledHeight, currentX + scaledWidth];
                    currentX += scaledWidth + spacing;
                } else {
                    // Right to left
                    currentX -= scaledWidth;
                    newFrame.geometricBounds = [startY, currentX, startY + scaledHeight, currentX + scaledWidth];
                    currentX -= spacing;
                }
            } else if (layoutChoice === 1) {
                // Stack vertically
                if (directionChoice === 0) {
                    // Top to bottom
                    newFrame.geometricBounds = [currentY, startX, currentY + scaledHeight, startX + scaledWidth];
                    currentY += scaledHeight + spacing;
                } else {
                    // Bottom to top
                    currentY -= scaledHeight;
                    newFrame.geometricBounds = [currentY, startX, currentY + scaledHeight, startX + scaledWidth];
                    currentY -= spacing;
                }
            } else {
                // Keep same position (overlapping) - direction doesn't matter
                // Center the scaled frame at the original position
                var originalCenterY = startY + (frameHeight / 2);
                var originalCenterX = startX + (frameWidth / 2);
                var centeredTop = originalCenterY - (scaledHeight / 2);
                var centeredLeft = originalCenterX - (scaledWidth / 2);
                newFrame.geometricBounds = [centeredTop, centeredLeft, centeredTop + scaledHeight, centeredLeft + scaledWidth];
            }

            newFrames.push(newFrame);
        }

        // Move original frame to back so duplicates are visible
        sourceFrame.sendToBack();

        // Select all new frames
        app.select(newFrames);

        alert("Successfully created " + copies + " duplicate frame(s) with wave scaling.");

    }, ScriptLanguage.JAVASCRIPT, undefined, UndoModes.ENTIRE_SCRIPT, "Duplicate Image with Wave Scale");

})();
