let previewObject = $('#iconPreview')

/**========================================================================
 *                           Icon Selection
 *========================================================================**/
let elemIconSelectorToggleBtn = $('#iconSelectorToggleButton')
let elemIconSelector = $('#iconSelector')

let iconsLoaded = false;
let iconList = []
let iconOffset = 0;
let iconObjects = $('#iconContainer>img', elemIconSelector)
let iconsPerPage = iconObjects.length;

let selectedIconName = defaultIconName

let iconContainer = $('#iconContainer')

function openIconSelector() {
    elemIconSelector.modal('show')

    if(!iconsLoaded) {
        iconsLoaded = true
        loadIcons()
        updatePreviewIcon()
    }
}

function unlockControls() {
    $('button', elemIconSelector).prop('disabled', false)
}

function loadIcons() {
    let docFrag = document.createDocumentFragment()

    // Get the list of all icons
    fetch('/$S3RES/icons/profile/icon-list.json')
        .then(res => res.json())
        .then((json) => {
            iconList = json
            showIcons()
            unlockControls()
        })
    
}

function showPrevious() {
    iconOffset -= iconsPerPage
    if(iconOffset < 0) {
        iconOffset = iconList.length + iconOffset;
    }
    showIcons()
}

function showNext() {
    iconOffset += iconsPerPage
    if(iconOffset >= iconList.length) {
        iconOffset = iconOffset - iconList.length;
    }
    showIcons()
}

function showIcons() {
    console.log(`Offset: ${iconOffset}, Total: ${iconList.length}`)
    for(let i = 0; i < iconsPerPage; i++) {
        let svg = iconObjects[i]
        let icon_path = iconList[(iconOffset + i) % iconList.length]
        svg.setAttribute('src', `/$S3RES/icons/profile/${icon_path}`)
        svg.setAttribute('data-name', icon_path.substring(0, icon_path.length - 4))
    }
}

iconContainer[0].addEventListener('click', (event) => {
    if(event.target.hasAttribute('data-name')) {
        selectedIconName = event.target.getAttribute('data-name')
        updatePreviewIcon()
    }
})

function updatePreviewIcon() {
    previewObject[0].setAttribute('data', `/$S3RES/icons/profile/${selectedIconName}.svg`)
    let colorInterval = setInterval(() => {
        if(previewObject[0].contentDocument != null)
        {
            clearInterval(colorInterval);
            updatePreviewColor()
        }

    }, 100)
}

/**========================================================================
 *                           Color Selection
 *========================================================================**/

// Attach a click event listener to the color selectors
let bgColorSelector = $('div[data-colorfor=bg]')[0]
let fgColorSelector = $('div[data-colorfor=fg]')[0]

let selectedBgColor = defaultBgColor
let selectedFgColor = defaultFgColor

bgColorSelector.addEventListener('click', (event) => {
    if(event.target.classList.contains('icon-color-cube')) {
        selectedBgColor = event.target.getAttribute('data-color')
        updatePreviewColor()
    }
})
fgColorSelector.addEventListener('click', (event) => {
    if(event.target.classList.contains('icon-color-cube')) {
        selectedFgColor = event.target.getAttribute('data-color')
        updatePreviewColor()
    }
})

function updatePreviewColor() {
    console.log("updating color")
    let svgElem = previewObject[0].contentDocument.documentElement
    let path = $('path', svgElem)
    path[0].setAttribute('fill', `#${selectedBgColor}`)
    path[1].setAttribute('fill', `#${selectedFgColor}`)
}

/**========================================================================
 *                           Submission
 *========================================================================**/

function closeModal() {
    elemIconSelector.modal('hide')
}

async function submitIcon() {
    // Disable buttons
    $('.actions button:first-child', elemIconSelector).prop('disabled', true)
    // Clear submission text
    $('#submitStatus', elemIconSelector).text('')

    let data = {
        icon: selectedIconName,
        fgColor: selectedFgColor,
        bgColor: selectedBgColor
    }

    let options = {
        body: JSON.stringify(data),
        headers: {
            "Content-Type": "application/json",
        },
        method: "POST",
    }

    let response = await fetch("/api/user/icon", options);
    if(response.ok) {
        $('.actions button:first-child', elemIconSelector).prop('disabled', false)
        $('#submitStatus', elemIconSelector).text('Icon Updated')
    } else {
        $('#submitStatus', elemIconSelector).text('Failed to update icon')
    }
}