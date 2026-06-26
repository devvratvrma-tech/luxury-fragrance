// Project Configuration
const FRAME_COUNT = 238;
const images = [];
let targetFrameIndex = 0;
let currentFrameIndex = 0;
const LERP_EASE = 0.15; // Smooth interpolation factor

// Canvas and DOM Elements
const canvas = document.getElementById('animation-canvas');
const context = canvas.getContext('2d');
const loader = document.getElementById('loader');
const loaderPct = document.getElementById('loader-pct');
const sections = document.querySelectorAll('.scroll-section');

// Drawer and Filter Elements
const drawer = document.getElementById('collection-drawer');
const closeDrawerBtn = document.getElementById('close-drawer');
const heroExploreBtn = document.getElementById('hero-explore');
const navCollectionsLink = document.getElementById('nav-collections');
const filterTabs = document.querySelectorAll('.filter-tab');
const catalogCards = document.querySelectorAll('.catalog-card');

// Zero-padding utility to map image names (e.g. 1 -> "001")
const getFramePath = (index) => {
  const padded = String(index).padStart(3, '0');
  return `/frames/ezgif-frame-${padded}.jpg`;
};

// Preload Images
function preloadImages() {
  return new Promise((resolve) => {
    let loadedCount = 0;
    
    for (let i = 1; i <= FRAME_COUNT; i++) {
      const img = new Image();
      img.onload = () => {
        loadedCount++;
        const pct = Math.floor((loadedCount / FRAME_COUNT) * 100);
        loaderPct.textContent = `${pct}%`;
        
        if (loadedCount === FRAME_COUNT) {
          resolve();
        }
      };
      img.onerror = () => {
        loadedCount++;
        if (loadedCount === FRAME_COUNT) {
          resolve();
        }
      };
      img.src = getFramePath(i);
      images.push(img);
    }
  });
}

// Draw Image Preserving Aspect Ratio ("cover" mode)
function drawImageCover(ctx, img) {
  const canvasWidth = ctx.canvas.width;
  const canvasHeight = ctx.canvas.height;
  const imgWidth = img.width;
  const imgHeight = img.height;
  
  const scale = Math.max(canvasWidth / imgWidth, canvasHeight / imgHeight);
  
  const newWidth = imgWidth * scale;
  const newHeight = imgHeight * scale;
  const x = (canvasWidth - newWidth) / 2;
  const y = (canvasHeight - newHeight) / 2;
  
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  ctx.drawImage(img, x, y, newWidth, newHeight);
}

// Handle Canvas Resizing
function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  
  context.scale(dpr, dpr);
  
  const drawIndex = Math.round(currentFrameIndex);
  if (images[drawIndex] && images[drawIndex].complete) {
    drawImageCover(context, images[drawIndex]);
  }
}

// Update Active Scroll Section Styling (Fade overlay text)
function updateActiveSection() {
  const scrollY = window.scrollY;
  const viewportHeight = window.innerHeight;
  
  sections.forEach((section) => {
    const sectionTop = section.offsetTop;
    const sectionHeight = section.offsetHeight;
    
    if (scrollY >= sectionTop - viewportHeight * 0.4 && 
        scrollY < sectionTop + sectionHeight - viewportHeight * 0.4) {
      section.classList.add('active');
    } else {
      section.classList.remove('active');
    }
  });
}

// Scroll Handler
function handleScroll() {
  const scrollTop = window.scrollY;
  
  // Find the first solid section that overlays the canvas
  const showcase = document.querySelector('section.relative.z-25');
  
  // We want the 238-frame animation to finish exactly when the canvas gets covered
  const maxVisibleScroll = showcase ? showcase.offsetTop : document.documentElement.scrollHeight - window.innerHeight;
  
  const scrollFraction = maxVisibleScroll <= 0 ? 0 : Math.min(1, scrollTop / maxVisibleScroll);
  
  targetFrameIndex = Math.min(FRAME_COUNT - 1, Math.floor(scrollFraction * FRAME_COUNT));
  
  updateActiveSection();
}

// Animation Loop (handles smooth interpolation of frames)
function tick() {
  const diff = targetFrameIndex - currentFrameIndex;
  currentFrameIndex += diff * LERP_EASE;
  
  const drawIndex = Math.round(currentFrameIndex);
  const activeImage = images[drawIndex];
  
  if (activeImage && activeImage.complete) {
    drawImageCover(context, activeImage);
  }
  
  requestAnimationFrame(tick);
}

// ==================== Interactive Drawer Logic ====================

// Open Drawer
function openDrawer() {
  drawer.classList.add('open');
  document.body.style.overflow = 'hidden'; // Disable page scrolling
}

// Close Drawer
function closeDrawer() {
  drawer.classList.remove('open');
  document.body.style.overflow = ''; // Enable page scrolling
}

// Product Filtering
function filterProducts(category) {
  catalogCards.forEach((card) => {
    const cardCategory = card.getAttribute('data-category');
    
    if (category === 'all' || cardCategory === category) {
      card.classList.remove('hidden-item');
      setTimeout(() => {
        card.classList.remove('fade-out-item');
      }, 50);
    } else {
      card.classList.add('fade-out-item');
      setTimeout(() => {
        if (card.classList.contains('fade-out-item')) {
          card.classList.add('hidden-item');
        }
      }, 400);
    }
  });
}

// Initialize Drawer Controls
function initDrawer() {
  // Bind open drawer triggers
  if (heroExploreBtn) heroExploreBtn.addEventListener('click', openDrawer);
  if (navCollectionsLink) navCollectionsLink.addEventListener('click', openDrawer);
  
  // Bind close drawer triggers
  if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', closeDrawer);
  
  // Close drawer if clicking on the background overlay
  const drawerBackdrop = document.querySelector('.drawer-backdrop');
  if (drawerBackdrop) {
    drawerBackdrop.addEventListener('click', closeDrawer);
  }
  
  // Bind Filter tabs
  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      // Deactivate all tabs
      filterTabs.forEach((t) => {
        t.classList.remove('active', 'bg-primary', 'text-white', 'border-primary');
        t.classList.add('border-secondary/20', 'text-on-surface-variant');
      });
      
      // Activate clicked tab
      tab.classList.add('active', 'bg-primary', 'text-white', 'border-primary');
      tab.classList.remove('border-secondary/20', 'text-on-surface-variant');
      
      const filterValue = tab.getAttribute('data-filter');
      filterProducts(filterValue);
    });
  });
}

// Initialization Entrypoint
async function init() {
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  
  // Setup drawer controls
  initDrawer();
  
  // Preload frames
  await preloadImages();
  
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
  
  loader.classList.add('loaded');
  
  // Trigger welcome text reveal animation on page load
  setTimeout(() => {
    const welcomeText = document.querySelector('.welcome-text');
    if (welcomeText) {
      welcomeText.classList.remove('opacity-0', 'translate-y-3');
      welcomeText.classList.add('opacity-100', 'translate-y-0');
    }
  }, 400);

  tick();
}

init();
