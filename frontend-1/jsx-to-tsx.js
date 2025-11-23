// rename-tsx-to-jsx.js
const fs = require('fs');
const path = require('path');

// Function to recursively get all .tsx files in a directory
function getAllTsxFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);

  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      // Skip node_modules and build directories
      if (!['node_modules', 'build', 'dist'].includes(file)) {
        getAllTsxFiles(filePath, fileList);
      }
    } else if (path.extname(file) === '.tsx') {
      fileList.push(filePath);
    }
  });

  return fileList;
}

// Main rename function
function renameAllFiles(sourceDir) {
  console.log('🔍 Scanning for .tsx files...\n');
  
  const tsxFiles = getAllTsxFiles(sourceDir);
  
  if (tsxFiles.length === 0) {
    console.log('❌ No .tsx files found!');
    return;
  }

  console.log(`📝 Found ${tsxFiles.length} .tsx file(s):\n`);
  
  tsxFiles.forEach((filePath, index) => {
    console.log(`${index + 1}. ${filePath}`);
  });

  console.log('\n🔄 Renaming files...\n');

  let successCount = 0;
  let errorCount = 0;

  tsxFiles.forEach(filePath => {
    try {
      // Create .jsx file path
      const jsxFilePath = filePath.replace(/\.tsx$/, '.jsx');
      
      // Rename the file
      fs.renameSync(filePath, jsxFilePath);
      
      console.log(`✅ ${path.basename(filePath)} → ${path.basename(jsxFilePath)}`);
      successCount++;
    } catch (error) {
      console.error(`❌ Error renaming ${filePath}:`, error.message);
      errorCount++;
    }
  });

  console.log(`\n✨ Rename complete!`);
  console.log(`   ✅ Success: ${successCount}`);
  console.log(`   ❌ Errors: ${errorCount}`);
}

// Specify the directory containing your source files
const sourceDirectory = './src'; // Change this to your target directory

// Run the rename
renameAllFiles(sourceDirectory);