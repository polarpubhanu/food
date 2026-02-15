document.addEventListener('DOMContentLoaded', () => {
    // Mobile Menu Toggle
    const mobileToggle = document.querySelector('.mobile-toggle');
    const navMenu = document.querySelector('.nav-menu');

    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            const icon = mobileToggle.querySelector('i');
            if (icon) {
                if (navMenu.classList.contains('active')) {
                    icon.classList.remove('fa-bars');
                    icon.classList.add('fa-times');
                } else {
                    icon.classList.remove('fa-times');
                    icon.classList.add('fa-bars');
                }
            }
        });
    }

    // Form Submissions (API Integrated)
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;

            submitBtn.disabled = true;
            submitBtn.textContent = 'Submitting...';

            const formData = new FormData(form);
            const data = {};
            // Helper to get value by ID or Name
            const getValue = (id) => {
                const el = document.getElementById(id);
                return el ? el.value : '';
            };

            // Determine endpoint based on page
            let endpoint = '';
            const currentPath = window.location.pathname;

            if (currentPath.includes('donate.html')) {
                endpoint = '/api/donate';
                data['donor_name'] = getValue('donor-name');
                data['food_type'] = getValue('food-type');
                data['quantity'] = getValue('quantity');
                data['pickup_address'] = getValue('pickup-address');
                data['pickup_time'] = getValue('pickup-time');
                data['contact_phone'] = form.querySelector('input[type="tel"]').value;
            } else if (currentPath.includes('volunteer.html')) {
                endpoint = '/api/volunteer';
                data['first_name'] = getValue('first-name');
                data['last_name'] = getValue('last-name');
                data['email'] = getValue('email');
                data['phone'] = getValue('phone');
                data['role'] = form.querySelector('select') ? form.querySelector('select').value : 'volunteer';
            } else if (currentPath.includes('ngo-request.html')) {
                endpoint = '/api/ngo-request';
                data['org_name'] = getValue('org-name');
                data['contact_person'] = getValue('contact-person');
                data['email'] = getValue('email');
                data['address'] = getValue('address');
                data['needs'] = getValue('needs');
            }

            try {
                const response = await fetch(endpoint, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(data),
                });

                if (response.ok) {
                    const result = await response.json();
                    alert('Success! Reference ID: ' + result.id);
                    form.reset();
                    // Redirect logic if needed
                    if (currentPath.includes('ngo')) window.location.href = 'index.html';
                } else {
                    const error = await response.json();
                    alert('Error: ' + JSON.stringify(error));
                }
            } catch (error) {
                console.error('Error:', error);
                alert('An error occurred. Is the backend server running?');
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        });
    });

    // Real-time Stats Fetching
    const statItems = document.querySelectorAll('.stat-item');
    if (statItems.length > 0) {
        fetch('/api/stats')
            .then(response => response.json())
            .then(data => {
                if (statItems.length >= 3) {
                    statItems[0].querySelector('.stat-number').textContent = data.meals_served;
                    statItems[1].querySelector('.stat-number').textContent = data.kg_rescued;
                    statItems[2].querySelector('.stat-number').textContent = data.active_volunteers;
                }
            })
            .catch(err => console.log('Stats API not available (using static defaults)'));
    }

    // Active Link Highlighting
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        if (link.getAttribute('href') === currentPath.split('/').pop()) {
            link.classList.add('active');
        }
    });

    // Notification / Toast System (New Feature)
    if (currentPath.includes('dashboard')) {
        const toastContainer = document.createElement('div');
        toastContainer.style.position = 'fixed';
        toastContainer.style.bottom = '20px';
        toastContainer.style.right = '20px';
        toastContainer.style.zIndex = '1000';
        toastContainer.style.display = 'flex';
        toastContainer.style.flexDirection = 'column';
        toastContainer.style.gap = '10px';
        document.body.appendChild(toastContainer);

        function showNotification(message, icon = 'fa-info-circle', color = '#2E7D32') {
            const toast = document.createElement('div');
            toast.style.background = 'white';
            toast.style.padding = '1rem';
            toast.style.borderRadius = '8px';
            toast.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
            toast.style.display = 'flex';
            toast.style.alignItems = 'center';
            toast.style.gap = '10px';
            toast.style.minWidth = '250px';
            toast.style.borderLeft = `4px solid ${color}`;
            toast.style.animation = 'slideInRight 0.3s ease-out';

            toast.innerHTML = `
                <i class="fas ${icon}" style="color: ${color}; font-size: 1.2rem;"></i>
                <div style="font-size: 0.9rem; font-weight: 500;">${message}</div>
            `;

            toastContainer.appendChild(toast);

            // Add CSS animation if not exists
            if (!document.getElementById('toast-style')) {
                const style = document.createElement('style');
                style.id = 'toast-style';
                style.innerHTML = `@keyframes slideInRight { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }`;
                document.head.appendChild(style);
            }

            setTimeout(() => {
                toast.style.transition = 'all 0.3s ease';
                toast.style.opacity = '0';
                toast.style.transform = 'translateX(100%)';
                setTimeout(() => toast.remove(), 300);
            }, 4000);
        }

        // Simulate activity periodically
        const messages = [
            { text: 'New donation posted near you', icon: 'fa-box-open', color: '#EF6C00' },
            { text: 'Downtown Bakery confirmed pickup', icon: 'fa-check-circle', color: '#2E7D32' },
            { text: '350kg food rescued today!', icon: 'fa-chart-line', color: '#1565C0' }
        ];

        // Show a notification every 30-60 seconds randomly (Reduced frequency for performance)
        setInterval(() => {
            if (Math.random() > 0.7) {
                const msg = messages[Math.floor(Math.random() * messages.length)];
                showNotification(msg.text, msg.icon, msg.color);
            }
        }, 30000);

        // Welcome notification
        setTimeout(() => showNotification('Dashboard Live Updates Enabled', 'fa-wifi', '#2E7D32'), 1500);
    }

    // Scroll Reveal Animation Observer
    const revealElements = document.querySelectorAll('.reveal');

    if (revealElements.length > 0) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target); // Only animate once
                }
            });
        }, {
            root: null,
            threshold: 0.15, // Trigger when 15% visible
            rootMargin: '0px 0px -50px 0px'
        });

        revealElements.forEach(element => {
            revealObserver.observe(element);
        });
    }

    // Ripple Effect
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(btn => {
        btn.addEventListener('click', function (e) {
            let x = e.clientX - e.target.getBoundingClientRect().left;
            let y = e.clientY - e.target.getBoundingClientRect().top;

            let ripples = document.createElement('span');
            ripples.style.left = x + 'px';
            ripples.style.top = y + 'px';
            ripples.classList.add('ripple');
            this.appendChild(ripples);

            setTimeout(() => {
                ripples.remove()
            }, 600);
        });
    });

    // 3D Tilt Effect on Cards
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = ((y - centerY) / centerY) * -10; // Max rotation deg
            const rotateY = ((x - centerX) / centerX) * 10;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
            card.style.transition = 'transform 0.5s ease';
        });

        card.addEventListener('mouseenter', () => {
            card.style.transition = 'none'; // Remove transition for instant follow
        });
    });
});
