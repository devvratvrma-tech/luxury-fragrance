
// DOM Elements
const loader = document.getElementById('loader');
const sections = document.querySelectorAll('.scroll-section');

// Drawer and Filter Elements
const drawer = document.getElementById('collection-drawer');
const closeDrawerBtn = document.getElementById('close-drawer');
const heroExploreBtn = document.getElementById('hero-explore');
const navCollectionsLink = document.getElementById('nav-collections');
const filterTabs = document.querySelectorAll('.filter-tab');
const catalogCards = document.querySelectorAll('.catalog-card');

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
  updateActiveSection();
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
function init() {
  // Setup drawer controls
  initDrawer();
  
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
  
  // Ensure loader is hidden immediately since there's no frame loading anymore
  setTimeout(() => {
      if (loader) loader.classList.add('loaded');
  }, 100);
  
  // Trigger welcome text reveal animation on page load
  setTimeout(() => {
    const welcomeText = document.querySelector('.welcome-text');
    if (welcomeText) {
      welcomeText.classList.remove('opacity-0', 'translate-y-3');
      welcomeText.classList.add('opacity-100', 'translate-y-0');
    }
  }, 400);
}

init();
