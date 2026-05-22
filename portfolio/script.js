document.addEventListener('DOMContentLoaded', () => {
    // Single declaration of common variables
    const navToggleButton = document.getElementById('nav-toggle-button');
    const navLinksContainer = document.querySelector('.nav-links'); // Renamed to avoid conflict if 'navLinks' is used for items
    const navbar = document.getElementById('navbar');
    const navLinkItems = document.querySelectorAll('.nav-links a');
    const sections = document.querySelectorAll('main section');
    const body = document.body; // Declared once
    const themeToggleButton = document.getElementById('theme-toggle-button'); // Declared once
    const themeIcon = themeToggleButton ? themeToggleButton.querySelector('i') : null; // Declared once, check if button exists

    let lastScrollTop = 0; // Declared once

    // Toggle mobile navigation
    function setupMobileMenu() {
        if (navToggleButton && navLinksContainer) {
            navToggleButton.addEventListener('click', () => {
                navLinksContainer.classList.toggle('active');
                const icon = navToggleButton.querySelector('i');
                if (navLinksContainer.classList.contains('active')) {
                    icon.classList.remove('fa-bars');
                    icon.classList.add('fa-times');
                } else {
                    icon.classList.remove('fa-times');
                    icon.classList.add('fa-bars');
                }
            });
        }
    }

    // Smooth scroll for nav links and close mobile menu on click
    function setupSmoothScroll() {
        navLinkItems.forEach(link => {
            link.addEventListener('click', function(e) {
                if (this.hash !== "") {
                    e.preventDefault();
                    const hash = this.hash;
                    const targetElement = document.querySelector(hash);
                    if (targetElement) {
                        const offsetTop = targetElement.offsetTop - navbar.offsetHeight;
                        window.scrollTo({
                            top: offsetTop,
                            behavior: "smooth"
                        });
                    }
                }
                if (navLinksContainer && navLinksContainer.classList.contains('active')) {
                    navLinksContainer.classList.remove('active');
                    if (navToggleButton) {
                        const icon = navToggleButton.querySelector('i');
                        icon.classList.remove('fa-times');
                        icon.classList.add('fa-bars');
                    }
                }
            });
        });
    }

    // Active link highlighting on scroll
    function highlightActiveLink() {
        let currentSectionId = '';
        const scrollPosition = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop;

        sections.forEach(section => {
            const sectionTop = section.offsetTop - navbar.offsetHeight - 50;
            const sectionBottom = sectionTop + section.offsetHeight;

            if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinkItems.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    }

    // Navbar hide/show on scroll
    function setupNavbarScrollBehavior() {
        window.addEventListener('scroll', () => {
            let scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            if (scrollTop > lastScrollTop && scrollTop > navbar.offsetHeight) {
                navbar.style.top = `-${navbar.offsetHeight}px`;
            } else {
                navbar.style.top = "0";
            }
            lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
            
            highlightActiveLink(); // Call highlight here as it depends on scroll
        });
    }
    
    // Theme switcher logic
    function setupThemeToggle() {
        if (!themeToggleButton || !themeIcon) return;

        const applyTheme = (theme) => {
            if (theme === 'light') {
                body.classList.add('light-mode');
                themeIcon.classList.remove('fa-sun');
                themeIcon.classList.add('fa-moon');
                localStorage.setItem('theme', 'light');
            } else {
                body.classList.remove('light-mode');
                themeIcon.classList.remove('fa-moon');
                themeIcon.classList.add('fa-sun');
                localStorage.setItem('theme', 'dark');
            }
        };

        const savedTheme = localStorage.getItem('theme') || 'dark';
        applyTheme(savedTheme);

        themeToggleButton.addEventListener('click', () => {
            if (body.classList.contains('light-mode')) {
                applyTheme('dark');
            } else {
                applyTheme('light');
            }
        });
    }

    // GitHub Repositories Fetching
    async function fetchGitHubRepos() {
        const username = 'tejuu15';
        const reposContainer = document.querySelector('.repos-container');
        const loadingMessage = document.querySelector('.loading-repos');

        if (!reposContainer) return; // Exit if container not found

        try {
            const response = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&direction=desc`);
            if (!response.ok) {
                throw new Error(`GitHub API error: ${response.status}`);
            }
            const repos = await response.json();

            if (loadingMessage) {
                loadingMessage.remove();
            }

            if (repos.length === 0) {
                reposContainer.innerHTML = '<p class="error-repos">No repositories found.</p>';
                return;
            }

            const nonForkRepos = repos.filter(repo => !repo.fork);
            const displayedRepos = nonForkRepos.slice(0, 6);

            displayedRepos.forEach(repo => {
                const repoCard = document.createElement('div');
                repoCard.classList.add('repo-card', 'animate-popIn');
                const language = repo.language ? repo.language : 'N/A';
                const description = repo.description ? repo.description : 'No description available.';

                repoCard.innerHTML = `
                    <h3><a href="${repo.html_url}" target="_blank" rel="noopener noreferrer">${repo.name}</a></h3>
                    <p>${description}</p>
                    <div class="repo-meta">
                        <span><i class="fas fa-star"></i> ${repo.stargazers_count}</span>
                        <span><i class="fas fa-code-branch"></i> ${repo.forks_count}</span>
                        <span><i class="fas fa-circle" style="color: ${getLanguageColor(language)};"></i> ${language}</span>
                    </div>
                    <a href="${repo.html_url}" target="_blank" rel="noopener noreferrer" class="repo-link">View on GitHub</a>
                `;
                reposContainer.appendChild(repoCard);
            });

        } catch (error) {
            console.error('Failed to fetch GitHub repositories:', error);
            if (loadingMessage) loadingMessage.remove();
            reposContainer.innerHTML = '<p class="error-repos">Could not load repositories. Please try again later.</p>';
        }
    }

    // Helper function to get a color for a language
    function getLanguageColor(language) {
        const colors = {
            'JavaScript': '#f1e05a', 'Python': '#3572A5', 'HTML': '#e34c26', 'CSS': '#563d7c',
            'Java': '#b07219', 'TypeScript': '#2b7489', 'C++': '#f34b7d', 'C': '#555555',
            'Shell': '#89e051', 'Ruby': '#701516', 'Go': '#00ADD8', 'PHP': '#4F5D95',
        };
        return colors[language] || '#cccccc';
    }

    // Animate Skill Progress Bars on Scroll
    function animateSkillBars() {
        const skillItems = document.querySelectorAll('.skill-item');
        if (skillItems.length === 0) return;

        const observerOptions = { root: null, rootMargin: '0px', threshold: 0.3 };
        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const progressBarFill = entry.target.querySelector('.progress-bar-fill');
                    const skillPercentageSpan = entry.target.querySelector('.skill-percentage');
                    const targetPercentage = parseInt(progressBarFill.getAttribute('data-percentage'));

                    progressBarFill.style.width = `${targetPercentage}%`;
                    let currentPercentage = 0;
                    const increment = targetPercentage / 100;
                    const interval = setInterval(() => {
                        currentPercentage += increment;
                        if (currentPercentage >= targetPercentage) {
                            currentPercentage = targetPercentage;
                            clearInterval(interval);
                        }
                        skillPercentageSpan.textContent = `${Math.round(currentPercentage)}%`;
                    }, 15);
                    
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);
        skillItems.forEach(item => observer.observe(item));
    }

    // Animate Timeline Items on Scroll
    function animateTimelineItems() {
        const timelineItems = document.querySelectorAll('.timeline-item');
        if (timelineItems.length === 0) return;

        const observerOptions = { root: null, rootMargin: '0px', threshold: 0.2 };
        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);
        timelineItems.forEach(item => observer.observe(item));
    }

    // General Content Section Animation on Scroll
    function animateSectionsOnScroll() {
        const contentSections = document.querySelectorAll('main section.content-section');
        if (contentSections.length === 0) return;

        contentSections.forEach(section => {
            section.classList.add('hidden-initially'); // Add this class to hide before animation
        });
        
        const observerOptions = { root: null, rootMargin: '0px', threshold: 0.1 };
        const observer = new IntersectionObserver((entries, observer) => { // Added observer to args
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-fadeInUp', 'visible'); // Use fadeInUp and ensure visible
                    entry.target.classList.remove('hidden-initially'); // Remove helper class
                    observer.unobserve(entry.target); // Unobserve after animation
                }
            });
        }, observerOptions);
        contentSections.forEach(section => observer.observe(section));
    }

    // Project Modal Functionality
    function setupProjectModal() {
        const projectCards = document.querySelectorAll('.project-card');
        const modal = document.getElementById('project-modal');
        if (!modal || projectCards.length === 0) return;

        const modalCloseBtn = modal.querySelector('.modal-close-btn');
        const modalImage = document.getElementById('modal-project-image');
        const modalTitle = document.getElementById('modal-project-title');
        const modalDescription = document.getElementById('modal-project-description');

        projectCards.forEach(card => {
            card.addEventListener('click', () => {
                const projectImageSrc = card.querySelector('img').src;
                const projectTitleText = card.querySelector('h3').textContent;
                const projectDescriptionText = card.querySelector('p').textContent;

                modalImage.src = projectImageSrc;
                modalTitle.textContent = projectTitleText;
                modalDescription.textContent = projectDescriptionText;
                
                modal.classList.add('active');
                body.style.overflow = 'hidden';
            });
        });

        if (modalCloseBtn) {
            modalCloseBtn.addEventListener('click', () => {
                modal.classList.remove('active');
                body.style.overflow = 'auto';
            });
        }

        window.addEventListener('click', (event) => {
            if (event.target === modal) {
                modal.classList.remove('active');
                body.style.overflow = 'auto';
            }
        });

        window.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && modal.classList.contains('active')) {
                modal.classList.remove('active');
                body.style.overflow = 'auto';
            }
        });
    }

    // Contact Form Submission with EmailJS
    function setupContactForm() {
        const contactForm = document.getElementById('contact-form');
        if (!contactForm) return;

        // Replace with your actual EmailJS User ID, Service ID, and Template ID
        const EMAILJS_USER_ID = 'YOUR_USER_ID'; 
        const EMAILJS_SERVICE_ID = 'YOUR_SERVICE_ID';
        const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';

        if (EMAILJS_USER_ID === 'YOUR_USER_ID') {
            console.warn("EmailJS User ID is not set. Contact form will not work.");
            // Optionally, disable the form or show a message to the user
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            if(submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Setup Required';
            }
            // Add a message within the form
            const messageDiv = document.createElement('p');
            messageDiv.textContent = 'Contact form is currently under setup. Please use other contact methods.';
            messageDiv.style.color = 'var(--accent-color-1)'; // Use a theme color
            messageDiv.style.textAlign = 'center';
            messageDiv.style.marginTop = '1rem';
            contactForm.appendChild(messageDiv);
            return; 
        }
        
        // Initialize EmailJS SDK
        emailjs.init(EMAILJS_USER_ID);

        contactForm.addEventListener('submit', function(event) {
            event.preventDefault();
            const submitButton = this.querySelector('button[type="submit"]');
            const originalButtonText = submitButton.innerHTML;
            submitButton.disabled = true;
            submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

            emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, this)
                .then(() => {
                    submitButton.innerHTML = '<i class="fas fa-check-circle"></i> Message Sent!';
                    setTimeout(() => {
                        submitButton.disabled = false;
                        submitButton.innerHTML = originalButtonText;
                        contactForm.reset();
                    }, 3000);
                }, (error) => {
                    console.error('EmailJS send failed:', error);
                    submitButton.innerHTML = '<i class="fas fa-exclamation-circle"></i> Sending Failed';
                     setTimeout(() => {
                        submitButton.disabled = false;
                        submitButton.innerHTML = originalButtonText;
                    }, 3000);
                });
        });
    }


    // Initialize all functionalities
    setupMobileMenu();
    setupSmoothScroll();
    setupNavbarScrollBehavior(); // Includes initial call to highlightActiveLink via scroll event
    setupThemeToggle();
    fetchGitHubRepos();
    animateSkillBars();
    animateTimelineItems();
    animateSectionsOnScroll();
    setupProjectModal();
    setupContactForm(); // Add this call
    
    // Initial call for active link highlighting if not covered by scroll behavior setup
    highlightActiveLink(); 

}); // End of DOMContentLoaded
