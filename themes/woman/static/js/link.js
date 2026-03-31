function singlePageScrollChangeLink() {
    const getIntersectionObserverInstance = (callback, options = {}) => {
        return new IntersectionObserver(entries => {
            entries.forEach(entry => {
            if (entry.isIntersecting) {
                callback(entry)
            }
            })
        }, {
            threshold: options.threshold || [1]
        });
    };

    const imgObserver = getIntersectionObserverInstance((entry) => {
        let img_src = entry.target.getAttribute('src');
        let img_src_arr = img_src.split("/");
        let img_filename = img_src_arr[img_src_arr.length - 1];
        let imgID = img_filename.split('.')[0];
        history.replaceState({
            page: 0
        }, "", '#imgID='+imgID);
    });

    document.querySelectorAll('img').forEach(function(item) {
        imgObserver.observe(item);
    })
}

singlePageScrollChangeLink();
