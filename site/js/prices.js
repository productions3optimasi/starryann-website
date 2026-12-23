/* StarryAnn: commission prices, sale and COMMS status. One source for the calculator and the Studio.
   Changed from starryann.com/studio (Annie), or by Claude. Keep the markers: the Studio reads and writes the JSON between them.
   promo.percent is the discount on the base price (size) only; the sale switches itself off after promo.ends (YYYY-MM-DD).
   "from" is the starting price shown on the home page and in the page descriptions. */
var STARRYANN_DATA = /*DATA*/{
  "comms": "OPEN",
  "promo": {
    "on": true,
    "name": "WINTER SALE",
    "percent": 25,
    "ends": "2026-12-31"
  },
  "prices": {
    "illustration": {
      "name": "Anime Illustration",
      "from": 45,
      "sizes": [
        {
          "id": "headshot",
          "name": "Headshot (Icon)",
          "price": 45
        },
        {
          "id": "half-body",
          "name": "Half body",
          "price": 70
        },
        {
          "id": "thigh-up",
          "name": "Thigh up",
          "price": 80
        },
        {
          "id": "full-body",
          "name": "Full body",
          "price": 90
        }
      ],
      "rigging": null,
      "addonsFrom": false,
      "addons": [
        {
          "id": "background",
          "name": "Background",
          "price": 75,
          "max": 1
        },
        {
          "id": "animation",
          "name": "Animation",
          "price": 75,
          "max": 1
        },
        {
          "id": "character",
          "name": "Additional Character (per character)",
          "price": 65,
          "max": 9
        }
      ],
      "included": [
        "High-res artboard up to 4000 px (other sizes on request)",
        "Plain, gradient or transparent background",
        "Unlimited revisions during the sketch stage",
        "Commercial use license"
      ]
    },
    "eye-banner": {
      "name": "Eye Banner",
      "from": 45,
      "sizes": [
        {
          "id": "eye-banner",
          "name": "Eye Banner",
          "price": 45
        }
      ],
      "rigging": null,
      "addonsFrom": false,
      "addons": [
        {
          "id": "animation",
          "name": "Animation",
          "price": 60,
          "max": 1
        },
        {
          "id": "accessories",
          "name": "Accessories",
          "price": 15,
          "max": 9
        },
        {
          "id": "day-night",
          "name": "Night Light & Day Light",
          "price": 40,
          "max": 1
        }
      ],
      "included": [
        "JPEG and transparent PNG files",
        "3000 × 1000 px at 350 DPI (other sizes on request)",
        "Commercial use",
        "Unlimited revisions during the sketch stage"
      ]
    },
    "live2d": {
      "name": "Live2D Model",
      "from": 100,
      "sizes": [
        {
          "id": "bust-up",
          "name": "Bust up (model art)",
          "price": 100,
          "rigging": 100
        },
        {
          "id": "half-body",
          "name": "Half body (model art)",
          "price": 200,
          "rigging": 200
        },
        {
          "id": "full-body",
          "name": "Full body (model art)",
          "price": 300,
          "rigging": 300
        }
      ],
      "rigging": true,
      "vbridger": 300,
      "addonsFrom": false,
      "addons": [
        {
          "id": "expression",
          "name": "Extra Expression",
          "price": 20,
          "max": 9
        },
        {
          "id": "toggles",
          "name": "Extra Toggles",
          "price": 30,
          "max": 9
        },
        {
          "id": "outfit",
          "name": "Extra Outfit",
          "price": 70,
          "max": 9
        },
        {
          "id": "pet",
          "name": "Extra Pet",
          "price": 50,
          "max": 9
        }
      ],
      "included": [
        "High-res PNG and JPG files",
        "Free expressions: Happy, Sad and Angry",
        "Commercial use for streaming",
        "Ready-to-use MOC3 file for VTube Studio (when you add rigging)",
        "Unlimited revisions, as long as the approved concept or sketch doesn't change",
        "Free showcase design"
      ]
    },
    "chibi-live2d": {
      "name": "Chibi Live2D Model",
      "from": 200,
      "sizes": [
        {
          "id": "full-body",
          "name": "Full body (model art)",
          "price": 200,
          "rigging": 200
        }
      ],
      "rigging": true,
      "vbridger": 100,
      "addonsFrom": false,
      "addons": [
        {
          "id": "expression",
          "name": "Extra Expression",
          "price": 20,
          "max": 9
        },
        {
          "id": "toggles",
          "name": "Extra Toggles",
          "price": 30,
          "max": 9
        },
        {
          "id": "outfit",
          "name": "Extra Outfit",
          "price": 70,
          "max": 9
        },
        {
          "id": "pet",
          "name": "Extra Pet",
          "price": 50,
          "max": 9
        }
      ],
      "included": [
        "High-res PNG and JPG files",
        "Free expressions: Happy, Sad and Angry",
        "Commercial use for streaming",
        "Ready-to-use MOC3 file for VTube Studio (when you add rigging)",
        "Unlimited revisions, as long as the approved concept or sketch doesn't change",
        "Free showcase design"
      ]
    }
  }
}/*END*/;
var PROMO = STARRYANN_DATA.promo;
var PRICES = STARRYANN_DATA.prices;
