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

const UrduTypingSystem = () => {
    const [isUrduMode, setIsUrduMode] = useState(true);
    const [typedCommand, setTypedCommand] = useState("");
    const [words, setWords] = useState([])
    const [hintsActiveIndex, setHintsActiveIndex] = useState(0);
    const [bodyTextSize, setBodyTextSize] = useState('text-3xl');
    const [paddingSize, setPaddingSize] = useState(paddingSizes[0]);
    const [currentFont, setCurrentFont] = useState('urdu-font-noori-regular');

    const hints = typedCommand.length >= 2 ? getPairsWhereKeysStartLike(typedCommand.slice(1)) : []

    const handleKeyDown = (e) => {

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
        paddingSize
    ]);

    return <div className="flex flex-col h-screen w-screen bg-gray-200">
        <div className={'flex bg-gray-900 items-center gap-3 h-14'}>
            <div className={'h-full w-24 text-white border-r-2 border-blue-500 flex justify-center items-center'}>{isUrduMode ? 'Urdu' : 'English'}</div>
            <div className={'text-blue-500 text-2xl'}>{typedCommand}</div>
        </div>
        <div className={`relative bg-yellow-300 h-full overflow-y-scroll ${paddingSize} custom-scrollbar ${currentFont} tracking-widest`}>
            {words.map(([k, v], index) => (
                <span key={index} className={`py-2 ${bodyTextSize}`}>{v}</span>
            ))}
        </div>
        {isUrduMode && hints.length > 0 && <div className={'absolute bottom-0 left-0 w-full hints-container bg-black/70 flex flex-wrap justify-center items-center gap-4 p-8'}>
            {hints.map(([k, v], index) => (
                <div key={k} className={`w-40 h-40 bg-gray-800/70 hover:bg-gray-800 cursor-pointer ${index === hintsActiveIndex ? 'border-blue-400 border-4' : 'border-green-400 border-2'} flex flex-col`}>
                    <p className={`${currentFont} h-4/5 text-white ${index === hintsActiveIndex ? 'text-5xl' : 'text-3xl'} p-4`}>{v}</p>
                    <span className={'h-1/5 text-white bg-gray-900 flex items-center px-1'}>{k}</span>
                </div>
            ))}
        </div>}
    </div>
}

export default UrduTypingSystem;
