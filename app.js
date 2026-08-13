(() => {
  const body = document.body;
  const progress = document.querySelector('.scroll-progress > span');
  const navLinks = [...document.querySelectorAll('.side-nav a[href^="#"]')];
  const sections = navLinks
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const ratio = max > 0 ? scrollY / max : 0;
    if (progress) progress.style.width = `${Math.min(100, Math.max(0, ratio * 100))}%`;
  };
  addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
      });
    });
  }, { rootMargin: '-18% 0px -68% 0px', threshold: 0 });
  sections.forEach(section => observer.observe(section));

  document.querySelectorAll('[data-mode]').forEach(button => {
    button.addEventListener('click', () => {
      const lab = button.dataset.mode === 'lab';
      body.classList.toggle('lab-mode', lab);
      document.querySelectorAll('[data-mode]').forEach(item => item.classList.remove('active'));
      button.classList.add('active');
      showToast(lab ? '실습 중심 보기로 전환했습니다.' : '전체 교안 보기로 전환했습니다.');
    });
  });

  document.querySelector('[data-print]')?.addEventListener('click', () => window.print());

  document.querySelectorAll('.copy-button').forEach(button => {
    button.addEventListener('click', async () => {
      const shell = button.closest('.prompt-shell');
      const text = shell?.querySelector('code')?.innerText || '';
      const originalLabel = button.textContent;
      try {
        await navigator.clipboard.writeText(text);
        button.textContent = '복사됨';
        showToast('프롬프트를 복사했습니다.');
        setTimeout(() => { button.textContent = originalLabel; }, 1500);
      } catch {
        const range = document.createRange();
        range.selectNodeContents(shell.querySelector('code'));
        const selection = getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        showToast('텍스트를 선택했습니다. Ctrl+C로 복사하세요.');
      }
    });
  });

  const sourceForm = document.querySelector('#source-builder');
  if (sourceForm) {
    const coreFields = [...sourceForm.querySelectorAll('[data-source-field]')];
    const progressLabel = document.querySelector('#source-progress-label');
    const progressBar = document.querySelector('#source-progress-bar');
    const fileInput = document.querySelector('#source-files');
    const fileList = document.querySelector('#source-file-list');
    const output = document.querySelector('#source-output');
    const preview = document.querySelector('#source-preview');
    const status = document.querySelector('#source-builder-status');
    const buildButton = document.querySelector('[data-build-source]');
    const copySourceButton = document.querySelector('[data-copy-source]');
    const downloadButton = document.querySelector('[data-download-source]');
    const resetButton = document.querySelector('[data-reset-source]');
    let generatedSource = '';

    const getValue = name => sourceForm.elements[name]?.value?.trim() || '';
    const safeValue = (name, fallback = '[확인 필요]') => getValue(name) || fallback;
    const formatBytes = bytes => bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`;

    const updateSourceProgress = () => {
      const complete = coreFields.filter(field => field.value.trim()).length;
      const percent = Math.round((complete / coreFields.length) * 100);
      progressLabel.textContent = `${complete} / ${coreFields.length}`;
      progressBar.style.width = `${percent}%`;
      if (!generatedSource) status.textContent = complete === coreFields.length
        ? '핵심 질문을 모두 작성했습니다. 원소스를 만들어보세요.'
        : `핵심 질문 ${coreFields.length - complete}개가 남았습니다.`;
    };

    const updateFileList = () => {
      const files = [...fileInput.files];
      fileList.innerHTML = '';
      files.forEach(file => {
        const item = document.createElement('li');
        const readable = /\.(txt|md|csv)$/i.test(file.name);
        item.textContent = `${file.name} · ${formatBytes(file.size)} · ${readable ? '내용 포함 가능' : '다음 AI 작업에 별도 첨부'}`;
        fileList.appendChild(item);
      });
    };

    const collectReadableFiles = async () => {
      const sections = [];
      for (const file of [...fileInput.files]) {
        if (!/\.(txt|md|csv)$/i.test(file.name)) continue;
        if (file.size > 500000) {
          sections.push(`### ${file.name}\n[파일이 커서 내용은 포함하지 않음 · AI 작업 시 원본 첨부]`);
          continue;
        }
        const text = await file.text();
        const clipped = text.length > 12000 ? `${text.slice(0, 12000)}\n\n[12,000자 이후 생략]` : text;
        sections.push(`### ${file.name}\n${clipped.trim() || '[내용 없음]'}`);
      }
      return sections.join('\n\n');
    };

    buildButton.addEventListener('click', async () => {
      if (!sourceForm.reportValidity()) {
        status.textContent = '표시된 핵심 질문을 먼저 작성하세요.';
        showToast('필수 질문을 확인해주세요.');
        return;
      }

      buildButton.disabled = true;
      status.textContent = '작성한 답과 선택한 자료를 원소스로 구성하고 있습니다.';
      const fileNames = [...fileInput.files].map(file =>
        `- ${file.name} (${formatBytes(file.size)})${/\.(txt|md|csv)$/i.test(file.name) ? ' · 아래 내용 포함' : ' · AI에게 별도 첨부 필요'}`
      );
      const readableFiles = await collectReadableFiles();
      const rawSource = getValue('rawSource');

      generatedSource = `# 프로필 원소스

> 이 문서는 내가 직접 답한 내용과 선택한 자료를 모은 기준 문서입니다. AI가 결과물을 만들 때 아래에 없는 사실은 추가하지 않습니다.

## 1. 프로필 목적

- 표시 이름: ${safeValue('displayName')}
- 만드는 목적: ${safeValue('profilePurpose')}
- 핵심 독자와 기대: ${safeValue('targetAudience')}
- 원하는 인상: ${safeValue('tone')}

## 2. 나는 어떤 사람인가

- 현재 역할: ${safeValue('currentRole')}
- 사람들이 나를 찾는 일: ${safeValue('knownFor')}
- 자주 사용하는 도구·자료: ${safeValue('tools')}
- 일할 때 지키는 기준: ${safeValue('workValues')}

## 3. 대표 경험 1

### 상황·문제
${safeValue('projectSituation')}

### 내가 한 행동
${safeValue('projectAction')}

### 결과·변화
${safeValue('projectResult')}

### 근거와 확인 필요
${safeValue('evidence')}

## 4. 공개 정보

- 공개 가능한 연락 수단: ${safeValue('contact', '[공개하지 않음]')}

## 5. 추가로 붙여넣은 원문

${rawSource || '[추가 원문 없음]'}

## 6. 선택한 참고 파일

${fileNames.length ? fileNames.join('\n') : '- 선택한 파일 없음'}

## 7. 읽을 수 있는 첨부자료 내용

${readableFiles || '[브라우저에서 읽어 포함한 첨부자료 없음]'}

## 8. AI 작업 규칙

- 위 내용과 첨부자료에서 확인되지 않는 회사명·직함·날짜·수치·자격은 만들지 않는다.
- 서로 충돌하는 정보는 하나로 합치지 말고 \`[확인 필요]\`로 남긴다.
- 대표 경험은 상황·행동·결과·근거를 구분한다.
- 목적과 독자에 필요하지 않은 개인정보는 결과물에서 제외한다.
`;

      preview.textContent = generatedSource;
      output.classList.add('ready');
      copySourceButton.disabled = false;
      downloadButton.disabled = false;
      buildButton.disabled = false;
      status.textContent = '원소스가 준비되었습니다. 저장 전 입력한 사실과 공개 범위를 확인하세요.';
      output.scrollIntoView({ behavior: 'smooth', block: 'start' });
      showToast('프로필 원소스를 만들었습니다.');
    });

    copySourceButton.addEventListener('click', async () => {
      if (!generatedSource) return;
      try {
        await navigator.clipboard.writeText(generatedSource);
        showToast('프로필 원소스를 복사했습니다.');
      } catch {
        const range = document.createRange();
        range.selectNodeContents(preview);
        const selection = getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        showToast('원소스를 선택했습니다. Ctrl+C로 복사하세요.');
      }
    });

    downloadButton.addEventListener('click', () => {
      if (!generatedSource) return;
      const blob = new Blob([generatedSource], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'career-source.md';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 0);
      showToast('Markdown 파일을 저장했습니다.');
    });

    resetButton?.addEventListener('click', event => {
      const hasInput = [...sourceForm.elements].some(field =>
        typeof field.value === 'string' && field.value.trim() && !['button', 'submit', 'reset'].includes(field.type)
      ) || Boolean(fileInput.files.length) || Boolean(generatedSource);
      if (hasInput && !confirm('작성한 입력과 만든 원소스를 모두 지울까요?')) {
        event.preventDefault();
      }
    });

    sourceForm.addEventListener('input', updateSourceProgress);
    fileInput.addEventListener('change', updateFileList);
    sourceForm.addEventListener('reset', () => setTimeout(() => {
      generatedSource = '';
      preview.textContent = '';
      fileList.innerHTML = '';
      output.classList.remove('ready');
      copySourceButton.disabled = true;
      downloadButton.disabled = true;
      status.textContent = '핵심 질문 8개를 먼저 작성하세요.';
      updateSourceProgress();
    }, 0));
    updateSourceProgress();
  }

  const promptForm = document.querySelector('#prompt-builder');
  if (promptForm) {
    const output = document.querySelector('#prompt-output-preview');
    const preview = document.querySelector('#built-prompt-preview');
    const status = document.querySelector('#prompt-builder-status');
    const buildButton = document.querySelector('[data-build-prompt]');
    const copyButton = document.querySelector('[data-copy-built-prompt]');
    const downloadButton = document.querySelector('[data-download-built-prompt]');
    let generatedPrompt = '';

    const getPromptValue = name => promptForm.elements[name]?.value?.trim() || '';
    const lines = value => value
      .split(/\n|\s+\/\s+/)
      .map(item => item.trim())
      .filter(Boolean)
      .map(item => `- ${item}`)
      .join('\n');

    buildButton?.addEventListener('click', () => {
      if (!promptForm.reportValidity()) {
        status.textContent = '독자·목적·참고 구성을 먼저 작성하세요.';
        showToast('필수 항목을 확인해주세요.');
        return;
      }

      const outputType = getPromptValue('outputType');
      const audience = getPromptValue('audience');
      const goal = getPromptValue('goal');
      const example = getPromptValue('example');
      const extra = getPromptValue('extra');

      generatedPrompt = `# 작업 목적
- 만들 결과물: ${outputType}
- 독자: ${audience}
- 독자가 이해하거나 행동해야 할 것: ${goal}

# 활용할 자료
- \`career-source.md\`: 나의 경력·역할·경험·성과에 대한 확인된 사실
- 참고 구성 또는 퓨샷: 아래에 입력한 결과 구성과 선택적으로 첨부한 참고 이미지

# 참고할 결과 구성
${lines(example)}
${extra ? `
# 추가 조건
- ${extra}
` : ''}
# 반드시 지킬 원칙
- 나에 대한 사실은 \`career-source.md\`를 유일한 기준으로 사용한다.
- 참고 이미지에서는 정보 순서와 분위기만 참고하고, 이미지 속 인물 정보는 가져오지 않는다.
- 자료에 없는 회사명·직함·날짜·자격·수치·성과를 만들지 않는다.
- 정보가 부족하거나 충돌하면 추측하지 않고 \`[확인 필요]\`로 표시한다.
- 반복 사용할 때 바꿔야 할 결과물·독자·목적·분위기는 변수로 분리한다.

# 요청
이 작업을 수행하기 위한 구조화된 마스터 프롬프트를 작성하자.

마스터 프롬프트를 작성하기 전에 결과에 영향을 주는
부족한 맥락을 최대 5개까지 한 번에 하나씩 질문해줘.
내 답변이 끝나면 다음 구조로 최종 마스터 프롬프트를 작성해.

1. 역할
2. 작업 목적
3. 입력 자료
4. 실행 절차
5. 출력 구조
6. 사실 사용 원칙
7. 변경 가능한 변수

아직 ${outputType} 자체는 만들지 마.
`;

      preview.textContent = generatedPrompt;
      output.classList.add('ready');
      copyButton.disabled = false;
      downloadButton.disabled = false;
      status.textContent = '메타프롬프트가 준비되었습니다. AI에게 붙여넣고 질문에 답하세요.';
      output.scrollIntoView({ behavior: 'smooth', block: 'start' });
      showToast('메타프롬프트를 만들었습니다.');
    });

    copyButton?.addEventListener('click', async () => {
      if (!generatedPrompt) return;
      try {
        await navigator.clipboard.writeText(generatedPrompt);
        showToast('메타프롬프트를 복사했습니다.');
      } catch {
        const range = document.createRange();
        range.selectNodeContents(preview);
        const selection = getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        showToast('프롬프트를 선택했습니다. Ctrl+C로 복사하세요.');
      }
    });

    downloadButton?.addEventListener('click', () => {
      if (!generatedPrompt) return;
      const blob = new Blob([generatedPrompt], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'master-prompt-request.md';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 0);
      showToast('메타프롬프트 Markdown 파일을 저장했습니다.');
    });
  }

  const toast = document.querySelector('.toast');
  let toastTimer;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 1900);
  }

  document.querySelectorAll('img[data-fallback]').forEach(img => {
    const source = img.getAttribute('src');
    let retries = 0;

    const clearFallback = () => {
      img.style.display = '';
      img.parentElement?.classList.remove('image-fallback');
      img.parentElement?.querySelector('.image-fallback-note')?.remove();
    };

    const showFallback = () => {
      img.style.display = 'none';
      img.parentElement?.classList.add('image-fallback');
      if (img.parentElement?.querySelector('.image-fallback-note')) return;
      const note = document.createElement('div');
      note.className = 'image-fallback-note';
      const heading = document.createElement('strong');
      const detail = document.createElement('span');
      heading.textContent = '시각 자료를 불러오지 못했습니다.';
      detail.textContent = img.alt || '페이지를 새로고침해 다시 확인해주세요.';
      note.append(heading, detail);
      img.parentElement?.prepend(note);
    };

    img.addEventListener('load', clearFallback);
    img.addEventListener('error', () => {
      if (source && retries < 2) {
        retries += 1;
        setTimeout(() => {
          img.style.display = '';
          img.src = `${source}${source.includes('?') ? '&' : '?'}asset-retry=${retries}`;
        }, retries * 450);
        return;
      }
      showFallback();
    });
  });

  document.querySelectorAll('img[src]').forEach(img => {
    const source = img.getAttribute('src') || '';
    if (!source || /^(?:https?:|data:|blob:)/i.test(source)) return;

    img.classList.add('downloadable-image');
    img.title = '클릭하여 원본 이미지 다운로드';

    if (img.closest('a[download]')) return;

    img.tabIndex = 0;
    img.setAttribute('role', 'link');
    img.setAttribute('aria-label', `${img.alt || '교안 이미지'} · 원본 이미지 다운로드`);

    const downloadImage = () => {
      const link = document.createElement('a');
      link.href = source;
      link.download = decodeURIComponent(source.split('/').pop()?.split('?')[0] || '교안_이미지');
      document.body.appendChild(link);
      link.click();
      link.remove();
      showToast('원본 이미지 다운로드를 시작합니다.');
    };

    img.addEventListener('click', downloadImage);
    img.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      downloadImage();
    });
  });
})();
