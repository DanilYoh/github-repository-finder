const queryInput = document.querySelector('#repository-query');
const status = document.querySelector('#search-status');
const suggestions = document.querySelector('#suggestions');
const savedList = document.querySelector('#saved-repositories');
const savedCount = document.querySelector('#saved-count');

const savedRepositories = new Map();
let activeRequest;

const debounce = (callback, delay) => {
  let timer;

  return (...args) => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => callback(...args), delay);
  };
};

const updateSavedCount = () => {
  const count = savedRepositories.size;
  savedCount.textContent = `${count} saved`;
};

const removeRepository = (repositoryId, listItem) => {
  savedRepositories.delete(repositoryId);
  listItem.remove();
  updateSavedCount();
};

const saveRepository = (repository) => {
  if (savedRepositories.has(repository.id)) {
    status.textContent = `${repository.full_name} is already saved.`;
    return;
  }

  savedRepositories.set(repository.id, repository);

  const listItem = document.createElement('li');
  listItem.className = 'repository-card';

  const details = document.createElement('div');
  const link = document.createElement('a');
  link.href = repository.html_url;
  link.target = '_blank';
  link.rel = 'noreferrer';
  link.textContent = repository.full_name;

  const description = document.createElement('p');
  description.textContent = repository.description || 'No description provided.';

  const metrics = document.createElement('p');
  metrics.className = 'metrics';
  metrics.textContent = `★ ${repository.stargazers_count.toLocaleString()} · ${repository.language || 'Language not specified'}`;

  const removeButton = document.createElement('button');
  removeButton.type = 'button';
  removeButton.className = 'remove-button';
  removeButton.textContent = 'Remove';
  removeButton.setAttribute('aria-label', `Remove ${repository.full_name}`);
  removeButton.addEventListener('click', () => removeRepository(repository.id, listItem));

  details.append(link, description, metrics);
  listItem.append(details, removeButton);
  savedList.append(listItem);
  updateSavedCount();

  queryInput.value = '';
  suggestions.replaceChildren();
  status.textContent = `${repository.full_name} added.`;
  queryInput.focus();
};

const renderSuggestions = (repositories) => {
  suggestions.replaceChildren();

  repositories.forEach((repository) => {
    const listItem = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'suggestion';
    button.textContent = `${repository.full_name} · ★ ${repository.stargazers_count.toLocaleString()}`;
    button.addEventListener('click', () => saveRepository(repository));
    listItem.append(button);
    suggestions.append(listItem);
  });
};

const searchRepositories = async () => {
  const query = queryInput.value.trim();

  if (query.length < 2) {
    activeRequest?.abort();
    suggestions.replaceChildren();
    status.textContent = 'Enter at least two characters.';
    return;
  }

  activeRequest?.abort();
  activeRequest = new AbortController();
  status.textContent = 'Searching GitHub…';

  try {
    const params = new URLSearchParams({
      order: 'desc',
      per_page: '5',
      q: `${query} in:name`,
      sort: 'stars',
    });
    const response = await fetch(`https://api.github.com/search/repositories?${params}`, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: activeRequest.signal,
    });

    if (!response.ok) {
      throw new Error((response.status === 403 || response.status === 429) ? 'GitHub rate limit reached. Try again later.' : 'Search is temporarily unavailable.');
    }

    const data = await response.json();
    renderSuggestions(data.items);
    status.textContent = data.items.length ? `${data.items.length} suggestions found.` : 'No repositories found.';
  } catch (error) {
    if (error.name !== 'AbortError') {
      suggestions.replaceChildren();
      status.textContent = error.message;
    }
  }
};

queryInput.addEventListener('input', debounce(searchRepositories, 400));
