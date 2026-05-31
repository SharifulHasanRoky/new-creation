// ===== PORTFOLIO EDITOR - Main Controller =====
class PortfolioEditor {
    constructor() {
        this.isEditMode = false;
        this.editBtn = document.getElementById('editBtn');
        this.saveBtn = document.getElementById('saveBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.editToolbar = document.getElementById('editToolbar');
        this.imageModal = document.getElementById('imageModal');
        this.currentImageTarget = null;

        this.init();
    }

    init() {
        this.loadSavedContent();
        this.bindEvents();
        this.initNavigation();
        this.initScrollAnimations();
        this.initParticles();
        this.initSkillBars();
        this.initContactForm();
    }

    // ===== EDIT MODE =====
    bindEvents() {
        // Edit mode toggle
        this.editBtn.addEventListener('click', () => this.toggleEditMode());
        this.saveBtn.addEventListener('click', () => this.saveContent());
        this.resetBtn.addEventListener('click', () => this.resetContent());

        // Image editing
        document.querySelectorAll('.editable-image').forEach(img => {
            img.addEventListener('click', () => {
                if (this.isEditMode) this.openImageModal(img);
            });
        });

        // Image modal
        document.getElementById('modalClose').addEventListener('click', () => this.closeImageModal());
        document.getElementById('uploadArea').addEventListener('click', () => {
            document.getElementById('imageInput').click();
        });
        document.getElementById('imageInput').addEventListener('change', (e) => this.handleImageUpload(e));
        document.getElementById('urlSubmit').addEventListener('click', () => this.handleImageUrl());

        // Close modal on backdrop click
        this.imageModal.addEventListener('click', (e) => {
            if (e.target === this.imageModal) this.closeImageModal();
        });

        // Drag and drop
        const uploadArea = document.getElementById('uploadArea');
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.style.borderColor = 'var(--primary)';
            uploadArea.style.background = 'rgba(99, 102, 241, 0.1)';
        });
        uploadArea.addEventListener('dragleave', () => {
            uploadArea.style.borderColor = '';
            uploadArea.style.background = '';
        });
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.style.borderColor = '';
            uploadArea.style.background = '';
            const file = e.dataTransfer.files[0];
            if (file && file.type.startsWith('image/')) {
                this.processImageFile(file);
            }
        });
    }

    toggleEditMode() {
        this.isEditMode = !this.isEditMode;
        document.body.classList.toggle('edit-mode', this.isEditMode);

        if (this.isEditMode) {
            this.enableEditing();
            this.editBtn.innerHTML = '<i class="fas fa-times"></i><span>Exit Edit</span>';
            this.editBtn.classList.add('active');
            this.saveBtn.classList.remove('hidden');
            this.resetBtn.classList.remove('hidden');
            this.editToolbar.classList.remove('hidden');
        } else {
            this.disableEditing();
            this.editBtn.innerHTML = '<i class="fas fa-pen"></i><span>Edit Mode</span>';
            this.editBtn.classList.remove('active');
            this.saveBtn.classList.add('hidden');
            this.resetBtn.classList.add('hidden');
            this.editToolbar.classList.add('hidden');
        }
    }

    enableEditing() {
        document.querySelectorAll('.editable').forEach(el => {
            el.setAttribute('contenteditable', 'true');
            el.setAttribute('spellcheck', 'false');
        });
    }

    disableEditing() {
        document.querySelectorAll('.editable').forEach(el => {
            el.removeAttribute('contenteditable');
        });
    }


    // ===== SAVE & LOAD =====
    saveContent() {
        const data = {};

        // Save text content
        document.querySelectorAll('.editable').forEach(el => {
            const field = el.dataset.field;
            if (field) {
                data[field] = el.textContent.trim();
            }
        });

        // Save images
        document.querySelectorAll('.editable-image').forEach(img => {
            const field = img.dataset.field;
            if (field) {
                data[`img_${field}`] = img.src;
            }
        });

        localStorage.setItem('portfolio_data', JSON.stringify(data));

        // Show success notification
        this.showNotification('Portfolio saved successfully!', 'success');

        // Exit edit mode
        this.toggleEditMode();
    }

    loadSavedContent() {
        const saved = localStorage.getItem('portfolio_data');
        if (!saved) return;

        const data = JSON.parse(saved);

        // Restore text content
        document.querySelectorAll('.editable').forEach(el => {
            const field = el.dataset.field;
            if (field && data[field]) {
                el.textContent = data[field];
            }
        });

        // Restore images
        document.querySelectorAll('.editable-image').forEach(img => {
            const field = img.dataset.field;
            if (field && data[`img_${field}`]) {
                img.src = data[`img_${field}`];
            }
        });
    }

    resetContent() {
        if (confirm('Are you sure you want to reset all changes? This will restore the default content.')) {
            localStorage.removeItem('portfolio_data');
            location.reload();
        }
    }

    // ===== IMAGE HANDLING =====
    openImageModal(img) {
        this.currentImageTarget = img;
        this.imageModal.classList.remove('hidden');
        document.getElementById('imageUrlInput').value = '';
    }

    closeImageModal() {
        this.imageModal.classList.add('hidden');
        this.currentImageTarget = null;
    }

    handleImageUpload(e) {
        const file = e.target.files[0];
        if (file) {
            this.processImageFile(file);
        }
    }

    processImageFile(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            if (this.currentImageTarget) {
                this.currentImageTarget.src = e.target.result;
                this.closeImageModal();
                this.showNotification('Image updated!', 'success');
            }
        };
        reader.readAsDataURL(file);
    }

    handleImageUrl() {
        const url = document.getElementById('imageUrlInput').value.trim();
        if (url && this.currentImageTarget) {
            this.currentImageTarget.src = url;
            this.closeImageModal();
            this.showNotification('Image updated!', 'success');
        }
    }

    // ===== NOTIFICATIONS =====
    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 2rem;
            right: 2rem;
            z-index: 100001;
            padding: 1rem 1.5rem;
            border-radius: 10px;
            font-size: 0.9rem;
            font-weight: 500;
            color: white;
            background: ${type === 'success' ? '#06d6a0' : '#ef4444'};
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            animation: slideIn 0.3s ease;
            font-family: 'Inter', sans-serif;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }


    // ===== NAVIGATION =====
    initNavigation() {
        const navbar = document.getElementById('navbar');
        const navToggle = document.getElementById('navToggle');
        const navMenu = document.getElementById('navMenu');
        const navLinks = document.querySelectorAll('.nav-link');

        // Scroll effect
        window.addEventListener('scroll', () => {
            if (window.scrollY > 100) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }

            // Active link highlighting
            this.updateActiveNav();
        });

        // Mobile toggle
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });

        // Close menu on link click
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
            });
        });

        // Smooth scroll
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(anchor.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });
    }

    updateActiveNav() {
        const sections = document.querySelectorAll('.section, .hero');
        const navLinks = document.querySelectorAll('.nav-link');
        let currentSection = '';

        sections.forEach(section => {
            const sectionTop = section.offsetTop - 200;
            if (window.scrollY >= sectionTop) {
                currentSection = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSection}`) {
                link.classList.add('active');
            }
        });
    }

    // ===== SCROLL ANIMATIONS =====
    initScrollAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    // Trigger skill bar animation
                    if (entry.target.closest('.skills')) {
                        this.animateSkillBars();
                    }
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

        // Observe stagger containers
        document.querySelectorAll('.skills-grid, .projects-grid, .testimonials-grid').forEach(grid => {
            grid.classList.add('stagger');
            observer.observe(grid);
        });

        // Observe individual elements
        document.querySelectorAll('.about-grid, .contact-grid, .section-header, .stat-box, .project-card, .skill-card').forEach(el => {
            observer.observe(el);
            el.style.opacity = '0';
            el.style.transform = 'translateY(20px)';
            el.style.transition = 'all 0.6s ease';
        });

        // Make visible when intersecting
        const showObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, { threshold: 0.1 });

        document.querySelectorAll('.about-grid, .contact-grid, .section-header, .stat-box, .project-card, .skill-card').forEach(el => {
            showObserver.observe(el);
        });
    }

    // ===== SKILL BARS =====
    initSkillBars() {
        // Set progress as CSS variable
        document.querySelectorAll('.skill-progress').forEach(bar => {
            const progress = bar.dataset.progress;
            bar.style.setProperty('--progress', `${progress}%`);
        });
    }

    animateSkillBars() {
        document.querySelectorAll('.skill-progress').forEach(bar => {
            if (!bar.classList.contains('animated')) {
                bar.classList.add('animated');
            }
        });
    }


    // ===== PARTICLE BACKGROUND =====
    initParticles() {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const container = document.getElementById('particles');
        container.appendChild(canvas);

        canvas.style.cssText = 'width:100%;height:100%;';

        let particles = [];
        let animFrame;

        function resize() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }

        function createParticles() {
            particles = [];
            const count = Math.min(80, Math.floor(window.innerWidth / 15));
            for (let i = 0; i < count; i++) {
                particles.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    vx: (Math.random() - 0.5) * 0.5,
                    vy: (Math.random() - 0.5) * 0.5,
                    radius: Math.random() * 2 + 0.5,
                    opacity: Math.random() * 0.5 + 0.1
                });
            }
        }

        function drawParticles() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            particles.forEach((p, i) => {
                // Move
                p.x += p.vx;
                p.y += p.vy;

                // Wrap around
                if (p.x < 0) p.x = canvas.width;
                if (p.x > canvas.width) p.x = 0;
                if (p.y < 0) p.y = canvas.height;
                if (p.y > canvas.height) p.y = 0;

                // Draw particle
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(99, 102, 241, ${p.opacity})`;
                ctx.fill();

                // Draw connections
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[j].x - p.x;
                    const dy = particles[j].y - p.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < 120) {
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = `rgba(99, 102, 241, ${0.1 * (1 - dist / 120)})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                }
            });

            animFrame = requestAnimationFrame(drawParticles);
        }

        resize();
        createParticles();
        drawParticles();

        window.addEventListener('resize', () => {
            resize();
            createParticles();
        });

        // Pause when not visible
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                cancelAnimationFrame(animFrame);
            } else {
                drawParticles();
            }
        });
    }

    // ===== CONTACT FORM =====
    initContactForm() {
        const form = document.getElementById('contactForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const btn = form.querySelector('button');
                const originalHTML = btn.innerHTML;

                btn.innerHTML = '<i class="fas fa-check"></i> <span>Message Sent!</span>';
                btn.style.background = 'var(--accent)';

                setTimeout(() => {
                    btn.innerHTML = originalHTML;
                    btn.style.background = '';
                    form.reset();
                }, 3000);

                this.showNotification('Message sent successfully!', 'success');
            });
        }
    }
}

// ===== NOTIFICATION ANIMATIONS =====
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { opacity: 0; transform: translateX(30px); }
        to { opacity: 1; transform: translateX(0); }
    }
    @keyframes slideOut {
        from { opacity: 1; transform: translateX(0); }
        to { opacity: 0; transform: translateX(30px); }
    }
`;
document.head.appendChild(style);

// ===== INITIALIZE =====
document.addEventListener('DOMContentLoaded', () => {
    new PortfolioEditor();
});
