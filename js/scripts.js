
/*My project requirements:

1. Fetch data from two JSON files:
- aboutMeData.json
- projectsData.json*/

let aboutMeData = null;
let projectsData = null;
let activeProjectId = null;

const REGEX_VALID_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGEX_ILLEGAL_EMAIL = /[^a-zA-Z0-9@._-]/;
const REGEX_ILLEGAL_MESSAGE = /[^a-zA-Z0-9@._-\s]/;

const PLACEHOLDER_CARD = 'images/card_placeholder_bg.webp';
const PLACEHOLDER_SPOTLIGHT = 'images/spotlight_placeholder_bg.webp';

function normalizeImagePath(path) {
    if (!path) return '';
    return path.replace(/^\.\.\/images\//, 'images/');
}

async function loadData() {
    try {
        const [aboutMeResponse, projectsResponse] = await Promise.all([
            fetch('./data/aboutMeData.json'),
            fetch('./data/projectsData.json')
        ]);

        if (!aboutMeResponse.ok || !projectsResponse.ok) {
            throw new Error('Failed to fetch data files');
        }

        aboutMeData = await aboutMeResponse.json();
        projectsData = await projectsResponse.json();

        initAboutMe();
        initProjects();
    } catch (error) {
        console.error('Error fetching portfolio data:', error);
        handleFetchError();
    }
}
/*
2. Build an "About Me" section dynamically:
- Create a paragraph for "about me" text
- Create an image using "headshot"
- Add them inside #aboutMe
- Ensure correct DOM structure (1 <p> and 1 div.headshotContainer)

 */

function initAboutMe() {
    const aboutMeContainer = document.getElementById('aboutMe');
    if (!aboutMeContainer) return;

    aboutMeContainer.innerHTML = '';

    const bioText = aboutMeData?.aboutMe || 'Biography is currently unavailable.';
    const bioParagraph = document.createElement('p');
    bioParagraph.textContent = bioText;

    const headshotContainer = document.createElement('div');
    headshotContainer.className = 'headshotContainer';

    const headshotImage = document.createElement('img');
    const rawHeadshotPath = aboutMeData?.headshot;

    headshotImage.src = rawHeadshotPath ? normalizeImagePath(rawHeadshotPath) : 'images/headshot.webp';
    headshotImage.alt = 'Headshot Photo';

    headshotImage.addEventListener('error', () => {
        headshotImage.src = 'images/headshot.webp';
    });

    headshotContainer.appendChild(headshotImage);

    aboutMeContainer.appendChild(bioParagraph);
    aboutMeContainer.appendChild(headshotContainer);
}

/* 
3. Build a Projects section:
- Fetch projectsData.json
- Create project cards dynamically using:
  - project_id
  - project_name
  - short_description
  - card_image (use as background)
- Each card must be clickable (NO inline HTML events)
- Clicking a card updates a project spotlight section
*/
function initProjects() {
    const projectList = document.getElementById('projectList');
    if (!projectList || !projectsData || projectsData.length === 0) return;

    projectList.innerHTML = '';

    projectsData.forEach(project => {
        const card = document.createElement('div');
        card.className = 'projectCard';
        card.id = project.project_id || `project-${Math.random().toString(36).substr(2, 9)}`;

        const cardBgImage = project.card_image ? normalizeImagePath(project.card_image) : PLACEHOLDER_CARD;
        card.style.backgroundImage = `url('${cardBgImage}')`;
        card.style.backgroundSize = 'cover';
        card.style.backgroundPosition = 'center';

        const cardTitle = document.createElement('h4');
        cardTitle.textContent = project.project_name || 'Untitled Project';

        const cardDesc = document.createElement('p');
        cardDesc.textContent = project.short_description || 'No description available.';

        card.appendChild(cardTitle);
        card.appendChild(cardDesc);

        card.addEventListener('click', () => {
            selectProject(project.project_id);
        });

        projectList.appendChild(card);
    });

    if (projectsData[0]) {
        selectProject(projectsData[0].project_id);
    }

    initProjectNavigation();
}

/*
4. Project spotlight must update:
- title
- long_description
- link (url)
- background image (spotlight_image)
- Must use fallback values if data is missing:
  - card_placeholder_bg.webp
  - spotlight_placeholder_bg.webp*/

function selectProject(projectId) {
    if (!projectsData) return;

    activeProjectId = projectId;
    const project = projectsData.find(p => p.project_id === projectId);
    if (!project) return;

    const spotlight = document.getElementById('projectSpotlight');
    if (spotlight) {
        const spotlightBgImage = project.spotlight_image ? normalizeImagePath(project.spotlight_image) : PLACEHOLDER_SPOTLIGHT;
        spotlight.style.backgroundImage = `url('${spotlightBgImage}')`;
        spotlight.style.backgroundSize = 'cover';
        spotlight.style.backgroundPosition = 'center';
    }

    const spotlightTitles = document.getElementById('spotlightTitles');
    if (spotlightTitles) {
        spotlightTitles.innerHTML = '';

        const titleEl = document.createElement('h3');
        titleEl.textContent = project.project_name || 'Untitled Project';
        spotlightTitles.appendChild(titleEl);

        const descEl = document.createElement('p');
        descEl.textContent = project.long_description || 'Detailed description is currently unavailable.';
        spotlightTitles.appendChild(descEl);

        const linkEl = document.createElement('a');
        if (project.url) {
            linkEl.href = project.url;
            linkEl.target = '_blank';
            linkEl.rel = 'noopener noreferrer';
            linkEl.textContent = 'Click here to see more...';
            linkEl.style.display = 'inline-block';
        } else {
            linkEl.removeAttribute('href');
            linkEl.textContent = 'No link available';
            linkEl.style.color = '#888';
            linkEl.style.cursor = 'default';
            linkEl.style.textDecoration = 'none';
        }
        spotlightTitles.appendChild(linkEl);
    }

    const cards = document.querySelectorAll('#projectList .projectCard');
    cards.forEach(card => {
        if (card.id === projectId) {
            card.classList.add('active');
            card.classList.remove('inactive');
        } else {
            card.classList.add('inactive');
            card.classList.remove('active');
        }
    });
}



/*5. Add scroll functionality:
- Navigation arrows scroll project cards
 */
function initProjectNavigation() {
    const btnLeft = document.querySelector('#projectNavArrows .arrow-left');
    const btnRight = document.querySelector('#projectNavArrows .arrow-right');
    const projectList = document.getElementById('projectList');

    if (!btnLeft || !btnRight || !projectList) return;

    const isDesktopQuery = window.matchMedia('(min-width: 1024px)');
    const scrollAmount = 220;

    btnLeft.addEventListener('click', () => {
        if (isDesktopQuery.matches) {
            projectList.scrollBy({ top: -scrollAmount, behavior: 'smooth' });
        } else {
            projectList.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
        }
    });

    btnRight.addEventListener('click', () => {
        if (isDesktopQuery.matches) {
            projectList.scrollBy({ top: scrollAmount, behavior: 'smooth' });
        } else {
            projectList.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    });
}

/*6. Form validation:
- Validate on submit (no HTML validation attributes used)
- Rules:
  - Email not empty
  - Message not empty
  - Valid email format using regex
  - No illegal characters (regex provided below)
  - Message max 300 characters
- Show error messages in:
  - emailError
  - messageError
- Show success alert if valid
- Show live character counter*/

function initFormValidation() {
    const contactForm = document.getElementById('formSection');
    const contactEmail = document.getElementById('contactEmail');
    const contactMessage = document.getElementById('contactMessage');
    const charCounter = document.getElementById('charactersLeft');
    const emailError = document.getElementById('emailError');
    const messageError = document.getElementById('messageError');

    if (!contactForm || !contactEmail || !contactMessage || !charCounter) return;

    contactMessage.addEventListener('input', () => {
        const currentLength = contactMessage.value.length;
        charCounter.textContent = `Characters: ${currentLength}/300`;

        if (currentLength > 300) {
            charCounter.style.color = 'var(--error)';
            charCounter.style.fontWeight = 'bold';
        } else {
            charCounter.style.color = '';
            charCounter.style.fontWeight = '';
        }
    });

    contactForm.addEventListener('submit', (event) => {
        event.preventDefault();

        emailError.textContent = '';
        messageError.textContent = '';
        contactEmail.style.borderColor = '';
        contactMessage.style.borderColor = '';

        const emailValue = contactEmail.value.trim();
        const messageValue = contactMessage.value.trim();
        let hasError = false;

        if (emailValue === '') {
            emailError.textContent = 'Email address is required.';
            contactEmail.style.borderColor = 'var(--error)';
            hasError = true;
        } else if (!REGEX_VALID_EMAIL.test(emailValue)) {
            emailError.textContent = 'Please enter a valid email address format (e.g., test@example.com).';
            contactEmail.style.borderColor = 'var(--error)';
            hasError = true;
        } else if (REGEX_ILLEGAL_EMAIL.test(emailValue)) {
            emailError.textContent = 'Email contains illegal characters. Only alphanumeric characters, @, ., _, and - are permitted.';
            contactEmail.style.borderColor = 'var(--error)';
            hasError = true;
        }

        if (messageValue === '') {
            messageError.textContent = 'Message is required.';
            contactMessage.style.borderColor = 'var(--error)';
            hasError = true;
        } else if (contactMessage.value.length > 300) {
            messageError.textContent = 'Message is too long. The maximum allowed limit is 300 characters.';
            contactMessage.style.borderColor = 'var(--error)';
            hasError = true;
        } else if (REGEX_ILLEGAL_MESSAGE.test(messageValue)) {
            messageError.textContent = 'Message contains illegal characters. Only alphanumeric, whitespace, and @, ., _, - characters are permitted.';
            contactMessage.style.borderColor = 'var(--error)';
            hasError = true;
        }

        if (!hasError) {
            alert('Form validation passed successfully!');
            contactForm.reset();
            charCounter.textContent = 'Characters: 0/300';
            charCounter.style.color = '';
            charCounter.style.fontWeight = '';
        }
    });
}


function handleFetchError() {
    const aboutMeContainer = document.getElementById('aboutMe');
    if (aboutMeContainer) {
        aboutMeContainer.innerHTML = '<p>Unable to retrieve profile biography at this time. Please reload or try again later.</p>';
    }

    const projectList = document.getElementById('projectList');
    if (projectList) {
        projectList.innerHTML = '<p>Unable to retrieve projects list at this time. Please reload or try again later.</p>';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    loadData();
    initFormValidation();
});
