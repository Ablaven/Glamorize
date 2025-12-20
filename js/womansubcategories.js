// Sparkle hover handled globally by js/shared.js

// --- Category Image Rotation Logic (Corrected) ---
        const categoryImages = {
            'pants-box': [
                'Images/womencategories/pants2.png',
                'Images/womencategories/pants3.png',
                'Images/womencategories/pants4.png'
            ],
            'tshirt-box': [
                'Images/womencategories/tshirt2.png',
                'Images/womencategories/tshirt3.png'
            ]
        };
        
        function rotateBackgrounds() {
            Object.keys(categoryImages).forEach(cls => {
                const el = document.querySelector(`.${cls}`);
                const images = categoryImages[cls];

                if (el && images.length > 0) {
                    let i = 0;
                    // Set the first image immediately so it doesn't stay blank/static
                    el.style.backgroundImage = `url('${images[0]}')`;

                    setInterval(() => {
                        i = (i + 1) % images.length;
                        // Log to console so you can see it working in Inspect tool
                        console.log(`Switching ${cls} to: ${images[i]}`);
                        el.style.backgroundImage = `url('${images[i]}')`;
                    }, 5000);
                }
            });
        }

        // Ensure this runs as soon as the DOM is ready
        if (document.readyState === 'complete') {
            rotateBackgrounds();
        } else {
            window.addEventListener('load', rotateBackgrounds);
        }
