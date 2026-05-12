// ============================================
// Hate Shield — Google Apps Script (SHARED)
// ============================================
//
// This single script serves BOTH websites:
//   1. Collection Website — receives new comments via POST
//   2. Annotation Website — fetches comments via GET, saves annotations via POST
//
// SETUP INSTRUCTIONS:
// 1. Create a new Google Sheet
// 2. Rename the first sheet tab to "Collection"
// 3. Add a second sheet tab called "Annotations"
// 4. Go to Extensions → Apps Script
// 5. Delete any existing code and paste this ENTIRE file
// 6. Click Save (Ctrl+S)
// 7. Click Deploy → New deployment
// 8. Type: "Web app"
// 9. Execute as: "Me"
// 10. Who has access: "Anyone"
// 11. Click Deploy and authorize when prompted
// 12. Copy the Web App URL — use this as GOOGLE_SCRIPT_URL in BOTH websites
//
// SHEET 1 "Collection" HEADERS (Row 1):
// A: sessionId | B: commentIndex | C: commentText | D: timestamp | E: annotationCount | F: status
//
// SHEET 2 "Annotations" HEADERS (Row 1):
// A: annotationId | B: annotatorSessionId | C: commentText | D: commentRowIndex
// E: class | F: targetCategories | G: severity | H: timestamp
//
// ============================================

// ---- POST Handler ----
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var action = data.action || "submitComment";

    if (action === "submitComment") {
      return handleSubmitComment(data);
    } else if (action === "submitAnnotation") {
      return handleSubmitAnnotation(data);
    } else {
      return jsonResponse({ success: false, error: "Unknown action: " + action });
    }
  } catch (error) {
    return jsonResponse({ success: false, error: error.toString() });
  }
}

// ---- GET Handler ----
function doGet(e) {
  try {
    var action = e.parameter.action || "status";

    if (action === "getNextComment") {
      var annotatorSessionId = e.parameter.annotatorSessionId || "";
      return handleGetNextComment(annotatorSessionId);
    }

    return jsonResponse({ status: "Hate Shield API is running" });
  } catch (error) {
    return jsonResponse({ success: false, error: error.toString() });
  }
}

// ============================================
// COLLECTION: Save a new comment
// ============================================
function handleSubmitComment(data) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Collection");

  if (!sheet) {
    sheet = ss.insertSheet("Collection");
  }

  // Auto-create headers if sheet is empty
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["sessionId", "commentIndex", "commentText", "timestamp", "annotationCount", "status"]);
  }

  sheet.appendRow([
    data.sessionId,
    data.commentIndex,
    data.commentText,
    data.timestamp,
    0,
    "pending"
  ]);

  return jsonResponse({ success: true });
}

// ============================================
// ANNOTATION: Get next unannotated comment
// ============================================
function handleGetNextComment(annotatorSessionId) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var collectionSheet = ss.getSheetByName("Collection");

  if (!collectionSheet || collectionSheet.getLastRow() <= 1) {
    return jsonResponse({ noMore: true });
  }

  // Get all collection data
  var lastRow = collectionSheet.getLastRow();
  var collectionData = collectionSheet.getRange(2, 1, lastRow - 1, 6).getValues();

  // Get all annotations to find which comments this session already annotated
  var annotationsSheet = ss.getSheetByName("Annotations");
  var annotatedBySession = {};

  if (annotationsSheet && annotationsSheet.getLastRow() > 1) {
    var annoData = annotationsSheet.getRange(2, 1, annotationsSheet.getLastRow() - 1, 4).getValues();
    for (var i = 0; i < annoData.length; i++) {
      var annoSessionId = annoData[i][1];
      var annoRowIndex = annoData[i][3];
      if (annoSessionId === annotatorSessionId) {
        annotatedBySession[annoRowIndex] = true;
      }
    }
  }

  // Find the best comment: not annotated by this session, annotationCount < 5, status != "complete"
  // Prioritize lowest annotationCount
  var bestComment = null;
  var bestCount = 999;

  for (var r = 0; r < collectionData.length; r++) {
    var rowIndex = r + 2; // actual row number in sheet (1-indexed, skip header)
    var commentText = collectionData[r][2];
    var annotationCount = collectionData[r][4] || 0;
    var status = collectionData[r][5] || "pending";

    // Skip if already complete or already annotated by this session
    if (status === "complete") continue;
    if (annotatedBySession[rowIndex]) continue;
    if (annotationCount >= 5) continue;

    // Skip empty comments
    if (!commentText || commentText.toString().trim() === "") continue;

    // Pick the one with lowest annotation count
    if (annotationCount < bestCount) {
      bestCount = annotationCount;
      bestComment = {
        rowIndex: rowIndex,
        commentText: commentText.toString(),
        annotationCount: annotationCount
      };
    }
  }

  if (!bestComment) {
    return jsonResponse({ noMore: true });
  }

  return jsonResponse({ comment: bestComment });
}

// ============================================
// ANNOTATION: Save annotation + update count
// ============================================
function handleSubmitAnnotation(data) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  // 1. Save to Annotations sheet
  var annotationsSheet = ss.getSheetByName("Annotations");
  if (!annotationsSheet) {
    annotationsSheet = ss.insertSheet("Annotations");
  }

  if (annotationsSheet.getLastRow() === 0) {
    annotationsSheet.appendRow([
      "annotationId", "annotatorSessionId", "commentText", "commentRowIndex",
      "class", "targetCategories", "severity", "timestamp"
    ]);
  }

  var annotationId = Utilities.getUuid();

  annotationsSheet.appendRow([
    annotationId,
    data.annotatorSessionId,
    data.commentText,
    data.commentRowIndex,
    data["class"],
    data.targetCategories,
    data.severity,
    data.timestamp
  ]);

  // 2. Update annotationCount in Collection sheet
  var collectionSheet = ss.getSheetByName("Collection");
  if (collectionSheet && data.commentRowIndex) {
    var rowIndex = data.commentRowIndex;
    var currentCount = collectionSheet.getRange(rowIndex, 5).getValue() || 0;
    var newCount = currentCount + 1;

    collectionSheet.getRange(rowIndex, 5).setValue(newCount);

    // If count reaches 5+, mark as complete
    if (newCount >= 5) {
      collectionSheet.getRange(rowIndex, 6).setValue("complete");
    }
  }

  return jsonResponse({ success: true, annotationId: annotationId });
}

// ============================================
// Utility: JSON response helper
// ============================================
function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
