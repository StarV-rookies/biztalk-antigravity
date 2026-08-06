document.addEventListener('DOMContentLoaded', () => {
    // DOM 요소 참조
    const inputText = document.getElementById('inputText');
    const outputText = document.getElementById('outputText');
    const charBadge = document.getElementById('charBadge');
    const targetCards = document.querySelectorAll('.target-card');
    const convertBtn = document.getElementById('convertBtn');
    const copyBtn = document.getElementById('copyBtn');
    const clearBtn = document.getElementById('clearBtn');
    const spinner = document.getElementById('spinner');
    const btnContent = convertBtn.querySelector('.btn-content');
    const btnLabel = convertBtn.querySelector('.btn-label');
    const templateChips = document.querySelectorAll('.template-chip');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    const resultStats = document.getElementById('resultStats');
    const responseTimeEl = document.getElementById('responseTime');
    const audienceBadgeEl = document.getElementById('audienceBadge');

    let selectedTarget = 'boss';
    const targetNames = {
        boss: '상사/임원 톤',
        colleague: '타팀 동료 톤',
        client: '고객/외부 톤',
        team: '팀 내 동료 톤'
    };

    // 1. 글자 수 갱신 함수
    function updateCharCount() {
        const len = inputText.value.length;
        charBadge.textContent = `${len}자`;
    }

    inputText.addEventListener('input', updateCharCount);

    // 2. 내용 지우기
    clearBtn.addEventListener('click', () => {
        inputText.value = '';
        updateCharCount();
        inputText.focus();
    });

    // 3. 퀵 템플릿 칩 클릭
    templateChips.forEach(chip => {
        chip.addEventListener('click', () => {
            inputText.value = chip.dataset.text;
            updateCharCount();
            inputText.focus();
            showToast('⚡ 예시 문장이 입력되었습니다.');
        });
    });

    // 4. 수신 대상 탭 선택
    targetCards.forEach(card => {
        card.addEventListener('click', () => {
            targetCards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            selectedTarget = card.dataset.target;
        });
    });

    // 5. 키보드 단축키 (Ctrl + Enter 또는 Cmd + Enter)
    inputText.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            convertTone();
        }
    });

    // 6. 타이핑 애니메이션 효과
    function typeEffect(element, text, speed = 15) {
        element.value = '';
        let i = 0;
        const timer = setInterval(() => {
            if (i < text.length) {
                element.value += text.charAt(i);
                i++;
                element.scrollTop = element.scrollHeight;
            } else {
                clearInterval(timer);
            }
        }, speed);
    }

    // 7. 변환 API 비동기 실행
    async function convertTone() {
        const text = inputText.value.trim();

        if (!text) {
            showToast('⚠️ 변환할 원문 내용을 먼저 작성해 주세요.');
            inputText.focus();
            return;
        }

        setLoading(true);
        const startTime = performance.now();

        try {
            const response = await fetch('/api/convert', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    text: text,
                    target_audience: selectedTarget
                })
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.detail || `서버 응답 에러 (${response.status})`);
            }

            const data = await response.json();
            const endTime = performance.now();
            const duration = ((endTime - startTime) / 1000).toFixed(2);

            // 결과 적용 및 타이핑 효과
            typeEffect(outputText, data.converted_text);
            copyBtn.disabled = false;

            // 통계 표시
            responseTimeEl.textContent = `${duration}s`;
            audienceBadgeEl.textContent = targetNames[selectedTarget] || selectedTarget;
            resultStats.classList.remove('hidden');

            showToast('✨ 완벽하게 업무 말투로 변환되었습니다!');

        } catch (error) {
            console.error('Tone conversion error:', error);
            showToast(`❌ 변환 실패: ${error.message}`);
        } finally {
            setLoading(false);
        }
    }

    // 8. 로딩 상태 제어
    function setLoading(isLoading) {
        if (isLoading) {
            convertBtn.disabled = true;
            spinner.classList.remove('hidden');
            btnLabel.textContent = '인공지능이 변환 중입니다...';
        } else {
            convertBtn.disabled = false;
            spinner.classList.add('hidden');
            btnLabel.textContent = '업무 말투로 변환하기';
        }
    }

    // 9. 복사하기 기능
    async function copyToClipboard() {
        const textToCopy = outputText.value;
        if (!textToCopy) return;

        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(textToCopy);
            } else {
                outputText.select();
                document.execCommand('copy');
            }
            showToast('📋 변환 문장이 클립보드에 복사되었습니다!');
        } catch (err) {
            console.error('Copy failed:', err);
            showToast('⚠️ 복사 실패: 직접 텍스트를 선택하여 복사해 주세요.');
        }
    }

    // 10. 토스트 메시지
    let toastTimeout;
    function showToast(message) {
        toastMessage.textContent = message;
        toast.classList.remove('hidden');

        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.classList.add('hidden');
        }, 3000);
    }

    // 이벤트 묶기
    convertBtn.addEventListener('click', convertTone);
    copyBtn.addEventListener('click', copyToClipboard);
});
