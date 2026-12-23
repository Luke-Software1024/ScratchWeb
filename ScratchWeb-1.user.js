// ==UserScript==
// @name         ScratchWeb
// @namespace    http://github.com/Luke-Software1024/ScratchWeb
// @version      1
// @description  Client side app for ScratchWeb
// @author       Luke-Software1024
// @match        https://scratch.mit.edu/*
// @run-at       document-start
// ==/UserScript==

(function() {
    'use strict';

    const f = unsafeWindow.fetch;
    unsafeWindow.fetch = async function (req, opt) {
        if (typeof req.url === "string") {
            if (req.url.startsWith("https://translate-service.scratch.mit.edu")) {
                const usp = new URLSearchParams(req.url.split("?")[1])
                for (const key of usp.keys()) {
                    console.log(key);
                }
                const lang = usp.get("language");
                const text = usp.get("text");
                return f(`http://localhost/translate?language=${lang}&text=${text}`, opt);
            }
        }
        return f(req, opt);
    }
})();