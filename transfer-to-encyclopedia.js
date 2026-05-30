#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Configuration
const SOURCE_DIR = '/tmp/encyclopedia/content'; // Encyclopedia repo
const TARGET_DIR = path.join(__dirname, 'content', 'docs'); // Current repo (les-)

// Helper function to read frontmatter
function parseFrontmatter(content) {
  const frontmatterRegex = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/;
  const match = content.match(frontmatterRegex);
  
  if (!match) {
    return { frontmatter: {}, content: content };
  }
  
  const frontmatterLines = match[1].split('\n');
  const frontmatter = {};
  
  frontmatterLines.forEach(line => {
    const colonIndex = line.indexOf(':');
    if (colonIndex > 0) {
      const key = line.slice(0, colonIndex).trim();
      let value = line.slice(colonIndex + 1).trim();
      // Remove quotes if present
      if (value.startsWith('"') && value.endsWith('"')) {
        value = value.slice(1, -1);
      }
      frontmatter[key] = value;
    }
  });
  
  return { frontmatter, content: match[2] };
}

// Helper function to convert plain markdown to fumadocs components
function convertToSourceOfTruth(content, title) {
  let converted = content;
  
  // Convert markdown links to Cards
  converted = converted.replace(/-\s*\[([^\]]+)\]\(([^)]+)\)(?:\s*-\s*([^\n]+))?/g, (match, linkTitle, href, description) => {
    if (description) {
      return `  <Card title="${linkTitle}" href="${href}">${description}</Card>`;
    } else {
      return `  <Card title="${linkTitle}" href="${href}" />`;
    }
  });
  
  // Wrap consecutive Card lines in Cards component
  converted = converted.replace(/((?:\s*<Card[^>]*\/>\s*\n?)+)/g, (match) => {
    return `<Cards>\n${match.trim()}\n</Cards>\n`;
  });
  
  // Convert blockquotes to Callout
  converted = converted.replace(/^>\s*\*\*([^*]+)\*\*\s*\n\s*\n>\s*([\s\S]*?)(?=\n\n|\n$|$)/gm, (match, title, calloutContent) => {
    const cleanContent = calloutContent.replace(/^>\s*/gm, '').trim();
    return `<Callout title="${title.trim()}">\n  ${cleanContent}\n</Callout>`;
  });
  
  // Add description to frontmatter if not present
  if (!converted.includes('description:')) {
    converted = converted.replace(/^---\ntitle: "[^"]+"\n---/, (match) => {
      return match.replace('---', `description: "${title}"\n---`);
    });
  }
  
  return converted;
}

// Helper function to slugify title
function slugify(title) {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

// Helper function to get all MDX files from encyclopedia structure
function getEncyclopediaFiles(dir) {
  const files = [];
  
  const items = fs.readdirSync(dir, { withFileTypes: true });
  
  for (const item of items) {
    const fullPath = path.join(dir, item.name);
    
    if (item.isDirectory() && item.name.match(/^[a-z]$/)) {
      // Recursively get files from letter folders
      const subFiles = getEncyclopediaFiles(fullPath);
      files.push(...subFiles);
    } else if (item.isFile() && item.name.endsWith('.mdx') && item.name !== 'index.mdx') {
      files.push(fullPath);
    }
  }
  
  return files;
}

// Main transfer function
function transferFiles() {
  console.log('Starting transfer from encyclopedia to les-...');
  console.log(`Source directory: ${SOURCE_DIR}`);
  console.log(`Target directory: ${TARGET_DIR}`);
  
  if (!fs.existsSync(SOURCE_DIR)) {
    console.error(`Source directory does not exist: ${SOURCE_DIR}`);
    process.exit(1);
  }
  
  // Ensure target directory exists
  if (!fs.existsSync(TARGET_DIR)) {
    fs.mkdirSync(TARGET_DIR, { recursive: true });
  }
  
  // Get all MDX files from encyclopedia (excluding index files)
  const files = getEncyclopediaFiles(SOURCE_DIR);
  
  if (files.length === 0) {
    console.log('No .mdx files found in encyclopedia content directory');
    return;
  }
  
  console.log(`Found ${files.length} files to transfer`);
  
  files.forEach(sourcePath => {
    const content = fs.readFileSync(sourcePath, 'utf-8');
    
    // Parse frontmatter
    const { frontmatter, content: bodyContent } = parseFrontmatter(content);
    
    if (!frontmatter.title) {
      console.warn(`Skipping ${sourcePath}: No title found in frontmatter`);
      return;
    }
    
    const title = frontmatter.title;
    console.log(`Processing: ${title}`);
    
    // Convert to sourceoftruth format
    const convertedContent = convertToSourceOfTruth(bodyContent, title);
    
    // Create new frontmatter with title and description
    const newFrontmatter = `---\ntitle: "${title}"\ndescription: "${title}"\n---\n\n`;
    
    // Determine target filename
    const slug = slugify(title);
    const targetPath = path.join(TARGET_DIR, `${slug}.mdx`);
    
    // Write file
    fs.writeFileSync(targetPath, newFrontmatter + convertedContent);
    console.log(`  Created: ${targetPath}`);
  });
  
  console.log('Transfer complete!');
}

// Run the transfer
transferFiles();
