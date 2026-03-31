function startAdListen() {
    const getIntersectionObserverInstance = (callback, options = {}) => {
        return new IntersectionObserver(entries => {
            entries.forEach(entry => {
            if (entry.isIntersecting) {
                callback(entry)
            }
            })
        }, {
            threshold: options.threshold || [0.4,0.5,0.6]
        });
    };

    let lastIntersectionRatio = {};
    let ad_in_window = {};
    const adListenObserver = getIntersectionObserverInstance((entry) => {
        if(entry.target.dataset.adStatus && entry.target.dataset.adStatus !== 'unfilled') {
            if(lastIntersectionRatio[entry.target.dataset.adSlot]) {
                if(entry.intersectionRatio > lastIntersectionRatio[entry.target.dataset.adSlot] && entry.intersectionRatio >= 0.5) {
                    ad_in_window[entry.target.dataset.adSlot] = true;
                } else {
                    ad_in_window[entry.target.dataset.adSlot] = false;
                }
            }
            lastIntersectionRatio[entry.target.dataset.adSlot] = entry.intersectionRatio;
            console.log(ad_in_window);
        } else {
            ad_in_window[entry.target.dataset.adSlot] = false;
        }
    });

    

    window.addEventListener("blur", function(e) {
        let ad_in_windows = Object.values(ad_in_window);
        for (let i = 0; i < ad_in_windows.length; i++) {
            if(ad_in_windows[i]) {
                if(typeof fbq == 'function') {
                    fbq('track', 'Lead');
                }
                break;
            }
        }
    })

    reObserve();

    function reObserve() {
        document.querySelectorAll('.adsbygoogle').forEach(function(item) {
            adListenObserver.unobserve(item);
            adListenObserver.observe(item);
        })
    }

    return {
        reObserve
    }
}

window.ad_listen_init = startAdListen();