function init() {
}
if (document.readyState === "complete" ||
    (document.readyState !== "loading" && !document.documentElement.doScroll)
) {
  init();
} else {
  document.addEventListener("DOMContentLoaded", init);
}


function formSubmit() {
    var form = document.getElementById('search-form');
    form.submit();
}

const loadGoogleAds = () => {
    (adsbygoogle = window.adsbygoogle || []).push({});
};
  
const canUseIntersectionObserver = () =>
    'IntersectionObserver' in window &&
    'IntersectionObserverEntry' in window &&
    'intersectionRatio' in window.IntersectionObserverEntry.prototype;

let lastPageLink = '';
let pageIdIndex = 0;
const fetchNext = (IntersectionObserverEntry, lazy_loading_ad = false) => {
    const nextLinks = document.querySelectorAll('.next_link');
    const nextLink = nextLinks[nextLinks.length - 1] ? nextLinks[nextLinks.length - 1].href : false;
    if (!nextLink || nextLink == lastPageLink) {
        return;
    }

    lastPageLink = nextLink;  
    fetch(nextLink).then((r) => {
        return r.text()
    }).then((t) => {
        if (document.getElementsByTagName('article').length > 0) {
            let regArticle = /<article(.|\r|\n|\r\n|\n\r)*<\/article>/;
            let matchText = t.match(regArticle);
            if (matchText && matchText.length > 0) {
                let articleId = 'article_' + (pageIdIndex++);
                let appendHtml = matchText[0].replace('<article', '<article statelink="' + nextLink + '" id="' + articleId + '" ');
                document.querySelector('.article-content').innerHTML += appendHtml;

                history.replaceState({
                    page: 0
                }, "", '#articleId='+articleId);

                document.querySelector("#" + articleId + ">h1").remove();
                document.querySelectorAll("article").forEach((e) => {
                    intersectObserver.observe(e)
                });

                if(lazy_loading_ad) {
                    fetchNext(null, lazy_loading_ad);
                    document.querySelectorAll("article").forEach((e) => {
                        adObserver.observe(e)
                    });
                } else {
                    loadGoogleAds();
                }

                if(window.ad_listen_init) {
                    ad_listen_init.reObserve();
                }
            }
        }
    });
};

const getIntersectionObserverInstance = (callback, options = {}) => {
    return new IntersectionObserver(entries => {
        entries.forEach(entry => {
        if (entry.isIntersecting) {
            callback(entry)
        }
        })
    }, {
        threshold: options.threshold || [0.5]
    });
};


const has_load_ad_ids = [];
const adObserver = getIntersectionObserverInstance((entry) => {
    if(has_load_ad_ids.indexOf(entry.target.id) == -1) {
        has_load_ad_ids.push(entry.target.id);
        loadGoogleAds();
    }
}, {threshold: [0]});
const bottomObserver = getIntersectionObserverInstance(fetchNext);
const intersectObserver = getIntersectionObserverInstance((entry) => {
    history.replaceState({
        page: 0
    }, "", '#articleId='+entry.target.getAttribute('id'));
});

const pageObserverEventInit = () => {
    if (canUseIntersectionObserver()) {
        bottomObserver.observe(document.querySelector("#article_bottom_div"));
    }
};

const adObserverEventInit = () => {
    if (canUseIntersectionObserver()) {
        fetchNext(null, true);
    }
}