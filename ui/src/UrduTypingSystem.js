import React, { useState } from "react";
import {english_letters} from "./datasets/english_letters";
import {getPairsWhereKeysStartLike} from "./datasets/urdu_set";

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
    ['Enter', 'Insert the selected hint'],
    ['← / →', 'Move between hints'],
    ['Esc', 'Clear the command'],
    ['Backspace', 'Delete the last word or character'],
    ['Space', 'Insert a space'],
    ['Ctrl + F', 'Toggle font (Noori / Kasheeda)'],
    ['Ctrl + =', 'Increase text size'],
    ['Ctrl + -', 'Decrease text size'],
    ['Ctrl + P', 'Increase padding'],
    ['Ctrl + Shift + P', 'Decrease padding'],
    ['Ctrl + C', 'Copy the text'],
    ['Ctrl + ?', 'Show this shortcuts dialog'],
]

const UrduTypingSystem = () => {
    const [isUrduMode, setIsUrduMode] = useState(true);
    const [typedCommand, setTypedCommand] = useState("");
    const [words, setWords] = useState([])
    const [hintsActiveIndex, setHintsActiveIndex] = useState(0);
    const [bodyTextSize, setBodyTextSize] = useState('text-3xl');
    const [paddingSize, setPaddingSize] = useState(paddingSizes[0]);
    const [currentFont, setCurrentFont] = useState('urdu-font-noori-regular');
    const [showShortcuts, setShowShortcuts] = useState(false);

    const hints = typedCommand.length >= 2 ? getPairsWhereKeysStartLike(typedCommand.slice(1)) : []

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

        console.log(e.key);
        console.log('IN ENG LETTER: ', english_letters.includes(e.key.toLowerCase()))
        console.log('TYPED CMD: ', typedCommand);
        console.log('STARTS WITH /:', typedCommand.startsWith("/"));
        console.log('WORDS: ', words);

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
        } else if (e.ctrlKey && e.key === 'f') {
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
        } else if (e.ctrlKey && e.key === 'p') {
            e.preventDefault();
            const sizeIndex = paddingSizes.indexOf(paddingSize);

            if (sizeIndex < paddingSizes.length - 1) {
                setPaddingSize(paddingSizes[sizeIndex + 1])
            }
        } else if (e.ctrlKey && e.key === 'P') {
            e.preventDefault();
            const sizeIndex = paddingSizes.indexOf(paddingSize);

            if (sizeIndex > 0) {
                setPaddingSize(paddingSizes[sizeIndex - 1])
            }
        } else if (e.ctrlKey && e.key === 'c') {
            e.preventDefault();
            let textToCopy = '';

            words.forEach(([_, v]) => {
                textToCopy += v
            })

            navigator.clipboard.writeText(textToCopy).then(() => {
                console.log("Text copied to clipboard!");
            }).catch((err) => {
                console.error("Failed to copy text: ", err);
            });
        } else if (e.ctrlKey && e.key === 'v') {
            navigator.clipboard.readText().then((clipboardText) => {
                const text = [...clipboardText];

                console.log(text); // Log the text or use it as needed
            }).catch((err) => {
                console.error('Failed to read clipboard: ', err);
            });
        } else if (e.key === '/') {
            e.preventDefault();
            setHintsActiveIndex(0);
            setTypedCommand('/')
        } else if (english_letters.includes(e.key.toLowerCase())) {
            e.preventDefault();

            if (isUrduMode) {
                if (typedCommand.startsWith("/")) {
                    const newValue = `${typedCommand}${e.key}`;
                    console.log(`New Value: ${newValue}`);
                    setHintsActiveIndex(0);
                    setTypedCommand(newValue);
                }
            } else {
                setWords([...words, [e.key, e.key]])
            }
        } else if (e.key === 'Backspace') {
            e.preventDefault();
            setHintsActiveIndex(0);

            if (typedCommand.startsWith('/')) {
                setTypedCommand(typedCommand.slice(0, -1))  // Removes last character
            } else {
                const newWordsArray = [...words];
                newWordsArray.pop();
                setWords([...newWordsArray]);
            }

        } else if (e.key === 'Escape') {
            e.preventDefault();
            setHintsActiveIndex(0);

            if (typedCommand.startsWith("/")) {
                setTypedCommand("");
            }
        } else if (e.key === 'ArrowRight') {
            e.preventDefault();

            if (typedCommand.startsWith("/") ) {
                if (hints.length > 0 && hintsActiveIndex < (hints.length - 1)) {
                    setHintsActiveIndex(hintsActiveIndex + 1);
                }
            }
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();

            if (typedCommand.startsWith("/") ) {
                if (hints.length > 0 && hintsActiveIndex > 0) {
                    setHintsActiveIndex(hintsActiveIndex - 1);
                }
            }
        } else if (e.key === 'Enter') {
            e.preventDefault();

            if (typedCommand.startsWith("/") && hints.length > 0) {
                if (hints.length > 0) {
                    setWords([...words, [...hints[hintsActiveIndex]]])
                }
            }
        } else if (e.key === ' ') {
            setWords([...words, ['__space__', ' ']])
        }
    };

    React.useEffect(() => {
        window.addEventListener("keydown", handleKeyDown);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [
        typedCommand, isUrduMode, hintsActiveIndex, words, bodyTextSize, currentFont,
        paddingSize, showShortcuts
    ]);

    return <div className="flex flex-col h-screen w-screen bg-gray-200">
        <style>{`
            @keyframes typing-cursor-blink {
                0%, 49% { opacity: 1; }
                50%, 100% { opacity: 0; }
            }
            .typing-cursor {
                display: inline-block;
                width: 2px;
                height: 1em;
                margin-inline-start: 2px;
                vertical-align: text-bottom;
                background-color: #111827;
                animation: typing-cursor-blink 1s step-end infinite;
            }
        `}</style>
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
        <div className={`relative bg-yellow-300 h-full overflow-y-scroll ${paddingSize} custom-scrollbar ${currentFont} tracking-widest`}>
            {words.map(([k, v], index) => (
                <span key={index} className={`py-2 ${bodyTextSize}`}>{v}</span>
            ))}
            <span className={`typing-cursor ${bodyTextSize}`} aria-hidden="true" />
        </div>
        {isUrduMode && hints.length > 0 && <div className={'absolute bottom-0 left-0 w-full hints-container bg-black/70 flex flex-wrap justify-center items-center gap-4 p-8'}>
            {hints.map(([k, v], index) => (
                <div key={k} className={`w-40 h-40 bg-gray-800/70 hover:bg-gray-800 cursor-pointer ${index === hintsActiveIndex ? 'border-blue-400 border-4' : 'border-green-400 border-2'} flex flex-col`}>
                    <p className={`${currentFont} h-4/5 text-white ${index === hintsActiveIndex ? 'text-5xl' : 'text-3xl'} p-4`}>{v}</p>
                    <span className={'h-1/5 text-white bg-gray-900 flex items-center px-1'}>{k}</span>
                </div>
            ))}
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
