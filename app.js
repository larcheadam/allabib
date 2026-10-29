const fs = require('fs');

const filePath = 'e:/allabib/app.js';
let content = fs.readFileSync(filePath, 'utf8');

// 1. Update loadStudentResources
const studentOldTarget = `      let hwText = '';
      if (file.file_url && file.file_url.startsWith('homework:')) {
        hwText = file.file_url.replace('homework:', '').trim();
      }
      
      let mediaContent = '';
      if (hwText) {
        mediaContent = \`
          <div class="homework-box mt-2 p-3 bg-light rounded border">
            <div class="fw-bold mb-1"><i class="fa-solid fa-pencil text-success"></i> \${currentLanguage === 'ar' ? 'نص الواجب / التمرين المنزلي:' : 'Consigne du devoir:'}</div>
            <div class="text-secondary" style="white-space: pre-wrap;">\${hwText}</div>
          </div>\`;`;

const studentNewReplacement = `      let hwText = '';
      if (file.file_url && file.file_url.startsWith('homework:')) {
        hwText = file.file_url.replace('homework:', '').trim();
      }

      // Format publication / assignment date
      let dateBadge = '';
      let dateDetailStr = '';
      if (file.created_at) {
        try {
          const d = new Date(file.created_at);
          const dateFormatted = d.toLocaleDateString(currentLanguage === 'ar' ? 'ar-MA' : 'fr-FR', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
          });
          const timeFormatted = d.toLocaleTimeString(currentLanguage === 'ar' ? 'ar-MA' : 'fr-FR', {
            hour: '2-digit',
            minute: '2-digit'
          });
          dateDetailStr = currentLanguage === 'ar' 
            ? \`\${dateFormatted} (\${timeFormatted})\` 
            : \`\${dateFormatted} à \${timeFormatted}\`;
          dateBadge = currentLanguage === 'ar'
            ? \`<span class="badge bg-light text-secondary border" style="font-size:0.75rem"><i class="fa-regular fa-calendar-days text-primary"></i> أُضيف بتاريخ: \${dateDetailStr}</span>\`
            : \`<span class="badge bg-light text-secondary border" style="font-size:0.75rem"><i class="fa-regular fa-calendar-days text-primary"></i> Ajouté le: \${dateDetailStr}</span>\`;
        } catch(e) {
          dateDetailStr = String(file.created_at).substring(0, 10);
          dateBadge = \`<span class="badge bg-light text-secondary border" style="font-size:0.75rem"><i class="fa-regular fa-calendar-days text-primary"></i> \${dateDetailStr}</span>\`;
        }
      }
      
      let mediaContent = '';
      if (hwText) {
        mediaContent = \`
          <div class="homework-box mt-2 p-3 bg-light rounded border">
            <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2 pb-1 border-bottom">
              <div class="fw-bold text-success"><i class="fa-solid fa-pencil"></i> \${currentLanguage === 'ar' ? 'نص الواجب / التمرين المنزلي:' : 'Consigne du devoir:'}</div>
              \${dateDetailStr ? \`<small class="text-muted"><i class="fa-regular fa-clock text-success"></i> \${currentLanguage === 'ar' ? 'تاريخ الوضع:' : 'Date de publication:'} <strong>\${dateDetailStr}</strong></small>\` : ''}
            </div>
            <div class="text-secondary" style="white-space: pre-wrap;">\${hwText}</div>
          </div>\`;`;

// Normalize line endings for replacement
const normalize = str => str.replace(/\r\n/g, '\n');

let normalizedContent = normalize(content);

if (!normalizedContent.includes(normalize(studentOldTarget))) {
  console.error('Error: studentOldTarget not found!');
  process.exit(1);
}

normalizedContent = normalizedContent.replace(
  normalize(studentOldTarget),
  normalize(studentNewReplacement)
);

// Also update the item.innerHTML in loadStudentResources
const studentOldHtml = `      item.innerHTML = \`
        <div class="d-flex align-items-center gap-3 mb-2">
          <div class="res-icon">
            <i class="fa-solid \${icon} fa-2x"></i>
          </div>
          <div class="res-info flex-grow-1">
            <h5 class="m-0">\${file.title} \${typeBadge}</h5>
            <small class="text-muted">\${subjectName} \${teacherName ? '| أستاذ ' + teacherName : ''}</small>
          </div>
        </div>
        \${mediaContent}
        \${downloadBtn}
      \`;`;

const studentNewHtml = `      item.innerHTML = \`
        <div class="d-flex align-items-center gap-3 mb-2 flex-wrap">
          <div class="res-icon">
            <i class="fa-solid \${icon} fa-2x"></i>
          </div>
          <div class="res-info flex-grow-1">
            <div class="d-flex align-items-center justify-content-between flex-wrap gap-2">
              <h5 class="m-0">\${file.title} \${typeBadge}</h5>
              \${dateBadge}
            </div>
            <div class="d-flex align-items-center flex-wrap gap-2 mt-1">
              <small class="text-muted"><i class="fa-solid fa-book-bookmark text-primary"></i> \${subjectName}</small>
              \${teacherName ? \`<small class="text-muted">| <i class="fa-solid fa-chalkboard-user text-secondary"></i> \${currentLanguage === 'ar' ? 'الأستاذ:' : 'Prof:'} \${teacherName}</small>\` : ''}
            </div>
          </div>
        </div>
        \${mediaContent}
        \${downloadBtn}
      \`;`;

if (!normalizedContent.includes(normalize(studentOldHtml))) {
  console.error('Error: studentOldHtml not found!');
  process.exit(1);
}

normalizedContent = normalizedContent.replace(
  normalize(studentOldHtml),
  normalize(studentNewHtml)
);

// 2. Update loadTeacherResources to also show date to teachers
const teacherOldTarget = `    let hwPreview = '';
    if (res.file_url && res.file_url.startsWith('homework:')) {
      const hwText = res.file_url.replace('homework:', '').trim();
      hwPreview = \`<div class="small text-muted mt-1" style="max-width:450px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;"><i class="fa-solid fa-pencil text-success"></i> \${hwText}</div>\`;
    }`;

const teacherNewTarget = `    let hwPreview = '';
    if (res.file_url && res.file_url.startsWith('homework:')) {
      const hwText = res.file_url.replace('homework:', '').trim();
      hwPreview = \`<div class="small text-muted mt-1" style="max-width:450px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;"><i class="fa-solid fa-pencil text-success"></i> \${hwText}</div>\`;
    }

    let dateBadge = '';
    if (res.created_at) {
      try {
        const d = new Date(res.created_at);
        const dateFormatted = d.toLocaleDateString(currentLanguage === 'ar' ? 'ar-MA' : 'fr-FR', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        });
        const timeFormatted = d.toLocaleTimeString(currentLanguage === 'ar' ? 'ar-MA' : 'fr-FR', {
          hour: '2-digit',
          minute: '2-digit'
        });
        const dateStr = currentLanguage === 'ar' ? \`\${dateFormatted} (\${timeFormatted})\` : \`\${dateFormatted} à \${timeFormatted}\`;
        dateBadge = currentLanguage === 'ar'
          ? \`<small class="text-muted d-block mt-1"><i class="fa-regular fa-calendar-days text-primary"></i> تاريخ الوضع: \${dateStr}</small>\`
          : \`<small class="text-muted d-block mt-1"><i class="fa-regular fa-calendar-days text-primary"></i> Publié le: \${dateStr}</small>\`;
      } catch(e) {}
    }`;

if (normalizedContent.includes(normalize(teacherOldTarget))) {
  normalizedContent = normalizedContent.replace(
    normalize(teacherOldTarget),
    normalize(teacherNewTarget)
  );

  const teacherOldHtml = `        <div>
          <strong class="d-block">\${res.title} \${typeBadge}</strong>
          <small class="text-muted">\${className ? className + ' | ' : ''}\${subjectName}</small>
          \${hwPreview}
        </div>`;

  const teacherNewHtml = `        <div>
          <strong class="d-block">\${res.title} \${typeBadge}</strong>
          <small class="text-muted">\${className ? className + ' | ' : ''}\${subjectName}</small>
          \${dateBadge}
          \${hwPreview}
        </div>`;

  normalizedContent = normalizedContent.replace(
    normalize(teacherOldHtml),
    normalize(teacherNewHtml)
  );
  console.log('Teacher resources date display updated.');
}

// Convert back to CRLF
const updatedContent = normalizedContent.replace(/\n/g, '\r\n');
fs.writeFileSync(filePath, updatedContent, 'utf8');
console.log('Successfully updated app.js with date display for exercises and homework!');
