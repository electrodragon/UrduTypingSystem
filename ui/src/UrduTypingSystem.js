import React, { useMemo, useRef, useState } from "react";
import {english_letters} from "./datasets/english_letters";
import {getPairsWhereKeysStartLike} from "./datasets/urdu_set";
import {vocabulary} from "./datasets/vocabulary";

const textSizes = [
    'text-xs', 'text-sm', 'text-base', 'text-lg', 'text-xl', 'text-2xl',
    'text-3xl', 'text-4xl', 'text-5xl', 'text-6xl', 'text-7xl',
    'text-8xl', 'text-9xl'
]

const paddingSizes = [
    'p-2', 'p-3', 'p-4', 'p-5', 'p-6', 'p-7', 'p-8', 'p-9',
    'p-10', 'p-11', 'p-12', 'p-13', 'p-14', 'p-15', 'p-16', 'p-17', 'p-18',
    'p-19', 'p-20', 'p-21', 'p-22', 'p-23', 'p-24', 'p-25', 'p-26', 'p-27'
]

const SHORTCUTS = [
    ['Ctrl + U', 'Switch to Urdu mode'],
    ['Ctrl + E', 'Switch to English mode'],
    ['/', 'Open the command palette'],
    ['Enter', 'Insert the selected hint or word'],
    ['↑ / ↓', 'Switch between the word and letter suggestions'],
    ['← / →', 'Move inside the active suggestions (or the cursor)'],
    ['Esc', 'Clear the command'],
    ['Backspace', 'Delete the selection or the previous character'],
    ['Ctrl + A', 'Select all'],
    ['Ctrl + C', 'Copy the selection (or all text when nothing is selected)'],
    ['Ctrl + X', 'Cut the selection'],
    ['Ctrl + V', 'Paste'],
    ['Ctrl + F', 'Toggle font (Noori / Kasheeda)'],
    ['Ctrl + =', 'Increase text size'],
    ['Ctrl + -', 'Decrease text size'],
    ['Ctrl + P', 'Increase padding'],
    ['Ctrl + Shift + P', 'Decrease padding'],
    ['Ctrl + ?', 'Show this shortcuts dialog'],
]

const UrduTypingSystem = () => {
    const [isUrduMode, setIsUrduMode] = useState(true);
    const [typedCommand, setTypedCommand] = useState("");
    const [text, setText] = useState("");
    const [caret, setCaret] = useState(0);
    const [hintsActiveIndex, setHintsActiveIndex] = useState(0);
    const [wordActiveIndex, setWordActiveIndex] = useState(0);
    const [activeTrail, setActiveTrail] = useState('letters');
    const [bodyTextSize, setBodyTextSize] = useState('text-3xl');
    const [paddingSize, setPaddingSize] = useState(paddingSizes[0]);
    const [currentFont, setCurrentFont] = useState('urdu-font-noori-regular');
    const [showShortcuts, setShowShortcuts] = useState(false);
    const textareaRef = useRef(null);

    const hints = typedCommand.length >= 2 ? getPairsWhereKeysStartLike(typedCommand.slice(1)) : []

    const wordContext = useMemo(() => {
        const before = text.slice(0, caret);
        const currentMatch = before.match(/(\S*)$/);
        const current = currentMatch ? currentMatch[1] : '';
        const start = before.length - current.length;
        const previousMatch = before.slice(0, start).trimEnd().match(/(\S+)$/);
        return { current, previous: previousMatch ? previousMatch[1] : '' };
    }, [text, caret]);

    const wordSuggestions = useMemo(() => {
        const { current, previous } = wordContext;
        const suggestions = [];
        const seen = new Set();
        const add = (word) => {
            if (word && !seen.has(word) && suggestions.length < 8) {
                seen.add(word);
                suggestions.push(word);
            }
        };

        if (current) {
            // Complete the word that is being typed.
            for (const word of vocabulary.words) {
                if (word !== current && word.startsWith(current)) add(word);
                if (suggestions.length >= 8) break;
            }
        } else if (previous && vocabulary.next[previous]) {
            // Predict the next word after a finished word.
            for (const word of vocabulary.next[previous]) add(word);
        }

        return suggestions;
    }, [wordContext]);

    const hasLetters = hints.length > 0;
    const hasWords = wordSuggestions.length > 0;
    const trail = hasLetters && hasWords ? activeTrail : (hasWords ? 'words' : 'letters');
    const safeWordIndex = Math.min(wordActiveIndex, Math.max(wordSuggestions.length - 1, 0));

    React.useEffect(() => {
        setWordActiveIndex(0);
    }, [wordSuggestions.join('\u0000')]);

    const placeCaret = (el, position) => {
        requestAnimationFrame(() => {
            el.focus();
            el.setSelectionRange(position, position);
        });
        setCaret(position);
    };

    const insertAtCursor = (value) => {
        const el = textareaRef.current;

        if (!el) {
            setText((prev) => prev + value);
            return;
        }

        const start = el.selectionStart ?? el.value.length;
        const end = el.selectionEnd ?? start;
        setText(el.value.slice(0, start) + value + el.value.slice(end));
        placeCaret(el, start + value.length);
    };

    const insertWordSuggestion = (word) => {
        const el = textareaRef.current;

        if (!el || !word) {
            return;
        }

        const start = el.selectionStart ?? el.value.length;
        const end = el.selectionEnd ?? start;
        const before = el.value.slice(0, start);
        const currentLength = (before.match(/(\S*)$/) || [''])[0].length;
        const wordStart = start - currentLength;
        const after = el.value.slice(end);
        const separator = after.startsWith(' ') || after.startsWith('\n') || after === '' ? ' ' : '';
        const inserted = word + separator;

        setText(before.slice(0, wordStart) + inserted + after);
        placeCaret(el, wordStart + inserted.length);
    };

    const handleKeyDown = (e) => {

        if (e.ctrlKey && (e.key === '?' || e.key === '/')) {
            e.preventDefault();
            setShowShortcuts((prev) => !prev);
            return;
        }

        if (showShortcuts) {
            e.preventDefault();
            if (e.key === 'Escape') {
                setShowShortcuts(false);
            }
            return;
        }

        if (e.ctrlKey && e.key === "u") {
            e.preventDefault();
            if (!isUrduMode) {
                setHintsActiveIndex(0);
                setIsUrduMode(true);
            }
        } else if (e.ctrlKey && e.key === "e") {
            e.preventDefault();
            if (isUrduMode) {
                setHintsActiveIndex(0);
                setIsUrduMode(false);
                setTypedCommand("");
            }
        } else if (e.ctrlKey && e.code === 'KeyF') {
            e.preventDefault();

            if (currentFont === 'urdu-font-noori-regular') {
                setCurrentFont('urdu-font-noori-kasheeda');
            } else {
                setCurrentFont('urdu-font-noori-regular');
            }
        } else if (e.ctrlKey && e.key === '=') {
            e.preventDefault();
            const sizeIndex = textSizes.indexOf(bodyTextSize);

            if (sizeIndex < textSizes.length - 1) {
                setBodyTextSize(textSizes[sizeIndex + 1])
            }
        } else if (e.ctrlKey && e.key === '-') {
            e.preventDefault();
            const sizeIndex = textSizes.indexOf(bodyTextSize);

            if (sizeIndex > 0) {
                setBodyTextSize(textSizes[sizeIndex - 1])
            }
        } else if (e.ctrlKey && e.code === 'KeyP') {
            // Same key for both directions: Shift decides. Independent of layout and caps lock.
            e.preventDefault();
            const sizeIndex = paddingSizes.indexOf(paddingSize);

            if (e.shiftKey) {
                if (sizeIndex > 0) {
                    setPaddingSize(paddingSizes[sizeIndex - 1])
                }
            } else if (sizeIndex < paddingSizes.length - 1) {
                setPaddingSize(paddingSizes[sizeIndex + 1])
            }
        } else if (e.ctrlKey && e.key === 'c') {
            // Copy the whole text only when nothing is selected; otherwise the browser copies the selection.
            const el = textareaRef.current;

            if (!el || el.selectionStart === el.selectionEnd) {
                e.preventDefault();
                navigator.clipboard.writeText(el ? el.value : '').then(() => {
                    console.log("Text copied to clipboard!");
                }).catch((err) => {
                    console.error("Failed to copy text: ", err);
                });
            }
        } else if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
            e.preventDefault();
            setHintsActiveIndex(0);
            setActiveTrail('letters');
            setTypedCommand('/')
        } else if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && (hasLetters || hasWords)) {
            e.preventDefault();

            if (hasLetters && hasWords) {
                setActiveTrail(trail === 'letters' ? 'words' : 'letters');
            } else {
                setActiveTrail(hasWords ? 'words' : 'letters');
            }
        } else if (e.key === 'Enter' && (hasLetters || hasWords)) {
            e.preventDefault();

            if (trail === 'words' && hasWords) {
                insertWordSuggestion(wordSuggestions[safeWordIndex]);
            } else if (hasLetters) {
                insertAtCursor(hints[hintsActiveIndex] ? hints[hintsActiveIndex][1] : '');
            }
        } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && (hasLetters || hasWords)) {
            e.preventDefault();

            if (trail === 'words' && hasWords) {
                if (e.key === 'ArrowRight' && wordActiveIndex < wordSuggestions.length - 1) {
                    setWordActiveIndex(wordActiveIndex + 1);
                } else if (e.key === 'ArrowLeft' && wordActiveIndex > 0) {
                    setWordActiveIndex(wordActiveIndex - 1);
                }
            } else if (hasLetters) {
                if (e.key === 'ArrowRight' && hintsActiveIndex < hints.length - 1) {
                    setHintsActiveIndex(hintsActiveIndex + 1);
                } else if (e.key === 'ArrowLeft' && hintsActiveIndex > 0) {
                    setHintsActiveIndex(hintsActiveIndex - 1);
                }
            }
        } else if (typedCommand.startsWith("/")) {
            if (e.key === 'Backspace') {
                e.preventDefault();
                setHintsActiveIndex(0);
                setTypedCommand(typedCommand.slice(0, -1));  // Removes last character
            } else if (e.key === 'Escape') {
                e.preventDefault();
                setHintsActiveIndex(0);
                setTypedCommand("");
            } else if (english_letters.includes(e.key.toLowerCase()) && !e.ctrlKey && !e.metaKey && !e.altKey) {
                e.preventDefault();
                setHintsActiveIndex(0);
                setTypedCommand(`${typedCommand}${e.key}`);
            }
        } else if (isUrduMode && english_letters.includes(e.key.toLowerCase()) && !e.ctrlKey && !e.metaKey && !e.altKey) {
            // Urdu mode: letters only feed the command palette, they are not typed into the text.
            e.preventDefault();
        }
        // Everything else (arrows, selection, copy/cut/paste, backspace, space, enter...) is handled natively by the textarea.
    };

    // Always dispatch to the latest handler, so fast key sequences can't hit stale state.
    const handleKeyDownRef = useRef(handleKeyDown);
    handleKeyDownRef.current = handleKeyDown;

    React.useEffect(() => {
        const listener = (e) => handleKeyDownRef.current(e);
        window.addEventListener("keydown", listener);
        return () => {
            window.removeEventListener("keydown", listener);
        };
    }, []);

    return <div className="flex flex-col h-screen w-screen bg-gray-200">
        <div className={'flex bg-gray-900 items-center gap-3 h-14'}>
            <div className={'h-full w-24 text-white border-r-2 border-blue-500 flex justify-center items-center'}>{isUrduMode ? 'Urdu' : 'English'}</div>
            <div className={'text-blue-500 text-2xl'}>{typedCommand}</div>
            <button
                className={'ml-auto mr-4 rounded border border-gray-600 px-2 py-1 text-xs text-gray-400 hover:border-blue-400 hover:text-blue-400'}
                onClick={() => setShowShortcuts(true)}
            >
                Ctrl + ? · Shortcuts
            </button>
        </div>
        <textarea
            ref={textareaRef}
            autoFocus
            spellCheck={false}
            className={`flex-1 w-full resize-none border-0 bg-yellow-300 outline-none ${paddingSize} custom-scrollbar ${currentFont} tracking-widest ${bodyTextSize} leading-loose`}
            value={text}
            onChange={(e) => {
                setText(e.target.value);
                setCaret(e.target.selectionStart);
            }}
            onSelect={(e) => setCaret(e.target.selectionStart)}
        />
        {isUrduMode && (hasWords || hasLetters) && <div className={'absolute bottom-0 left-0 w-full bg-black/60 flex flex-col gap-3 p-4'}>
            {hasWords && <div className={'flex flex-wrap justify-center items-center gap-2'}>
                {wordSuggestions.map((word, index) => (
                    <button
                        key={word}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => insertWordSuggestion(word)}
                        className={`${currentFont} px-4 py-1 rounded bg-gray-800/80 hover:bg-gray-800 text-white text-2xl border-2 ${trail === 'words' && index === safeWordIndex ? 'border-blue-400' : 'border-green-400/60'}`}
                    >
                        {word}
                    </button>
                ))}
            </div>}
            {hasLetters && <div className={'flex flex-wrap justify-center items-center gap-3'}>
                {hints.map(([k, v], index) => (
                    <div key={k} className={`w-24 h-24 bg-gray-800/70 hover:bg-gray-800 cursor-pointer ${trail === 'letters' && index === hintsActiveIndex ? 'border-blue-400 border-4' : 'border-green-400 border-2'} flex flex-col`}>
                        <p className={`${currentFont} h-4/5 text-white ${trail === 'letters' && index === hintsActiveIndex ? 'text-4xl' : 'text-2xl'} p-2`}>{v}</p>
                        <span className={'h-1/5 text-white bg-gray-900 flex items-center px-1 text-sm'}>{k}</span>
                    </div>
                ))}
            </div>}
        </div>}
        {showShortcuts && (
            <div
                className={'fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4'}
                onClick={() => setShowShortcuts(false)}
            >
                <div
                    className={'w-full max-w-lg overflow-hidden rounded-lg border border-gray-700 bg-gray-900 text-gray-100 shadow-2xl'}
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className={'flex items-center justify-between border-b border-gray-700 px-5 py-3'}>
                        <h2 className={'text-lg font-bold text-blue-400'}>Keyboard Shortcuts</h2>
                        <button
                            className={'text-2xl leading-none text-gray-400 hover:text-white'}
                            onClick={() => setShowShortcuts(false)}
                        >
                            ×
                        </button>
                    </div>
                    <dl className={'max-h-[70vh] overflow-y-auto custom-scrollbar px-5 py-3 text-sm'}>
                        {SHORTCUTS.map(([keys, description]) => (
                            <div key={keys} className={'flex items-center justify-between gap-4 border-b border-gray-800 py-1.5 last:border-0'}>
                                <dt className={'text-gray-300'}>{description}</dt>
                                <dd className={'flex shrink-0 gap-1'}>
                                    {keys.split(' + ').map((key) => (
                                        <kbd key={key} className={'rounded border border-gray-600 bg-gray-800 px-1.5 py-0.5 font-mono text-xs text-gray-200'}>{key}</kbd>
                                    ))}
                                </dd>
                            </div>
                        ))}
                    </dl>
                    <p className={'border-t border-gray-700 px-5 py-2 text-xs text-gray-500'}>Press Ctrl + ? or Esc to close</p>
                </div>
            </div>
        )}
    </div>
}

export default UrduTypingSystem;
