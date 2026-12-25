// CodeMirror setup with VS Code–style suggestions: Tab/Enter accept, inline ghost preview,
// globals/member completion, React + TypeScript snippets, words from the document.
import {EditorView,keymap,lineNumbers,highlightActiveLineGutter,highlightSpecialChars,drawSelection,dropCursor,rectangularSelection,crosshairCursor,highlightActiveLine,ViewPlugin,Decoration,WidgetType} from '@codemirror/view'
import {EditorState,Prec} from '@codemirror/state'
import {foldGutter,indentOnInput,syntaxHighlighting,defaultHighlightStyle,bracketMatching,foldKeymap,syntaxTree} from '@codemirror/language'
import {history,defaultKeymap,historyKeymap,indentWithTab} from '@codemirror/commands'
import {highlightSelectionMatches,searchKeymap} from '@codemirror/search'
import {autocompletion,closeBrackets,closeBracketsKeymap,completionKeymap,acceptCompletion,selectedCompletion,snippetCompletion as snip,startCompletion} from '@codemirror/autocomplete'
import {lintKeymap} from '@codemirror/lint'
import {javascript,scopeCompletionSource} from '@codemirror/lang-javascript'
import {oneDark} from '@codemirror/theme-one-dark'

const hook=(name,detail,info)=>({label:name,type:'function',detail,info,boost:3})
const reactApi=[
 snip('const [${state}, set${State}] = useState(${initial})',{label:'ust',type:'keyword',detail:'snippet',info:'const [state, setState] = useState(initial)',boost:3}),
 snip('useEffect(() => {\n\t${}\n\treturn () => {}\n}, [${deps}])',{label:'uef',type:'keyword',detail:'snippet',info:'Run side effects after render; return a cleanup function.',boost:3}),
 snip('const ${value} = useMemo(() => ${compute}, [${deps}])',{label:'umemo',type:'keyword',detail:'snippet',info:'Memoize an expensive derived value.',boost:3}),
 snip('const ${fn} = useCallback((${args}) => {\n\t${}\n}, [${deps}])',{label:'ucb',type:'keyword',detail:'snippet',info:'Memoize a callback between renders.',boost:3}),
 snip('const ${ref} = useRef(${initial})',{label:'uref',type:'keyword',detail:'snippet',info:'Mutable ref that persists across renders.',boost:3}),
 snip('const [${state}, dispatch] = useReducer(${reducer}, ${initial})',{label:'ured',type:'keyword',detail:'snippet'}),
 hook('useState','React hook','const [state, setState] = useState(initial)'),hook('useEffect','React hook','Run side effects after render; return a cleanup function.'),
 hook('useMemo','React hook','Memoize an expensive derived value.'),hook('useCallback','React hook','Memoize a callback between renders.'),
 hook('useRef','React hook','Mutable ref that persists across renders.'),hook('useReducer','React hook'),
 hook('useContext','React hook','Read a context value.'),
 hook('useLayoutEffect','React hook','Like useEffect, fires synchronously after DOM mutations.'),
 hook('useId','React hook'),hook('useTransition','React hook'),hook('useDeferredValue','React hook'),
 hook('useSyncExternalStore','React hook'),hook('useOptimistic','React hook'),hook('useActionState','React hook'),
 hook('createContext','React'),hook('forwardRef','React'),hook('memo','React'),hook('startTransition','React'),
 snip('export function ${Component}(${props}) {\n\treturn (\n\t\t<div>${}</div>\n\t)\n}',{label:'rfc',type:'keyword',detail:'React component',info:'Function component skeleton'}),
 snip('try {\n\t${}\n} catch (${error}) {\n\t\n} finally {\n\t\n}',{label:'tryf',type:'keyword',detail:'try / catch / finally'}),
 snip('const controller = new AbortController()\n${}',{label:'abort',type:'keyword',detail:'AbortController'}),
 snip('async function ${name}(${params}) {\n\t${}\n}',{label:'afn',type:'keyword',detail:'async function'}),
 snip('const ${name} = async (${params}) => {\n\t${}\n}',{label:'aarrow',type:'keyword',detail:'async arrow function'}),
 snip('console.log(${})',{label:'log',type:'keyword',detail:'console.log',boost:1}),
 snip('interface ${Name} {\n\t${}\n}',{label:'interface',type:'keyword',detail:'TypeScript interface'}),
 snip('type ${Name} = ${}',{label:'type',type:'keyword',detail:'TypeScript type alias'}),
 ...'string number boolean unknown never undefined null void readonly keyof typeof Record Partial Required Pick Omit Promise Array ReturnType Awaited'.split(' ').map(label=>({label,type:'type',detail:'TS'}))
]
const reactSource=ctx=>{
 const word=ctx.matchBefore(/[\w$]+/)
 if(!word&&!ctx.explicit)return null
 const node=syntaxTree(ctx.state).resolveInner(ctx.pos,-1).name
 if(/String|Comment|TemplateString/.test(node)||ctx.matchBefore(/\.[\w$]*$/))return null
 return {from:word?word.from:ctx.pos,options:reactApi,validFor:/^[\w$]*$/}
}
// Sources must be stable references: CodeMirror tracks pending queries by function identity.
// scopeCompletionSource adds browser globals + members (console., Math., JSON., Promise.…).
const sources=[{autocomplete:reactSource},{autocomplete:scopeCompletionSource(globalThis)}]

// Ghost text: preview the rest of the highlighted suggestion after the cursor.
class Ghost extends WidgetType{
 constructor(text){super();this.text=text}
 eq(o){return o.text===this.text}
 toDOM(){const s=document.createElement('span');s.className='cm-ghost';s.setAttribute('aria-hidden','true');s.textContent=this.text;return s}
 ignoreEvent(){return true}
}
const ghost=ViewPlugin.fromClass(class{
 constructor(v){this.decorations=this.build(v.state)}
 update(u){this.decorations=this.build(u.state)}
 build(state){
  const c=selectedCompletion(state),sel=state.selection.main
  if(!c||!sel.empty)return Decoration.none
  const typed=/[\w$]*$/.exec(state.sliceDoc(Math.max(0,sel.head-80),sel.head))[0]
  const text=c.label
  if(!text.toLowerCase().startsWith(typed.toLowerCase())||text.length<=typed.length)return Decoration.none
  return Decoration.set([Decoration.widget({widget:new Ghost(text.slice(typed.length)),side:1}).range(sel.head)])
 }
},{decorations:v=>v.decorations})

const theme=EditorView.theme({
 '.cm-ghost':{opacity:.45,fontStyle:'italic',pointerEvents:'none'},
 '.cm-tooltip.cm-tooltip-autocomplete':{background:'#1f2428',border:'1px solid #454545',borderRadius:'6px',boxShadow:'0 6px 18px rgba(0,0,0,.45)',overflow:'hidden'},
 '.cm-tooltip.cm-tooltip-autocomplete > ul':{fontFamily:'Consolas,monospace',fontSize:'14px',maxHeight:'16em',minWidth:'280px'},
 '.cm-tooltip.cm-tooltip-autocomplete > ul > li':{padding:'2px 10px 2px 4px',lineHeight:'1.6',display:'flex',alignItems:'center',color:'#d4d4d4'},
 '.cm-tooltip.cm-tooltip-autocomplete > ul > li[aria-selected]':{background:'#04395e',color:'#fff'},
 '.cm-completionLabel':{flex:'1'},
 '.cm-completionMatchedText':{textDecoration:'none',color:'#2aaaff',fontWeight:'700'},
 '.cm-completionDetail':{marginLeft:'16px',fontStyle:'normal',opacity:.6,fontSize:'12px'},
 '.cm-completionIcon':{width:'1.3em',opacity:.9,paddingRight:'.5em'},
 '.cm-completionIcon-function, .cm-completionIcon-method':{color:'#b180d7'},
 '.cm-completionIcon-variable':{color:'#75beff'},
 '.cm-completionIcon-property':{color:'#75beff'},
 '.cm-completionIcon-class, .cm-completionIcon-type, .cm-completionIcon-interface':{color:'#ee9d28'},
 '.cm-completionIcon-keyword':{color:'#cccccc'},
 '.cm-completionIcon-constant':{color:'#4fc1ff'},
 '.cm-completionIcon-text':{color:'#888'},
 '.cm-tooltip.cm-completionInfo':{background:'#252526',border:'1px solid #454545',borderRadius:'6px',padding:'6px 10px',maxWidth:'340px',fontFamily:'"Segoe UI",sans-serif',fontSize:'13px',color:'#ccc'}
})

export function createEditor({parent,doc,onChange,label='Code editor',describedBy}){
 return new EditorView({parent,doc,extensions:[
  lineNumbers(),highlightActiveLineGutter(),highlightSpecialChars(),history(),foldGutter(),drawSelection(),dropCursor(),
  EditorState.allowMultipleSelections.of(true),EditorState.tabSize.of(2),indentOnInput(),
  syntaxHighlighting(defaultHighlightStyle,{fallback:true}),bracketMatching(),closeBrackets(),
  rectangularSelection(),crosshairCursor(),highlightActiveLine(),highlightSelectionMatches(),
  javascript({jsx:true,typescript:true}),
  EditorState.languageData.of(()=>sources),
  // Registered before autocompletion() so Tab accepts a suggestion before jumping snippet fields.
  Prec.highest(keymap.of([{key:'Tab',run:acceptCompletion},{key:'Ctrl-Space',run:startCompletion},{key:'Ctrl-i',run:startCompletion}])),
  autocompletion({activateOnTypingDelay:40,icons:true,maxRenderedOptions:60,closeOnBlur:true,interactionDelay:0}),
  ghost,
  keymap.of([...closeBracketsKeymap,...defaultKeymap,...searchKeymap,...historyKeymap,...foldKeymap,...completionKeymap,...lintKeymap,indentWithTab]),
  oneDark,theme,EditorView.lineWrapping,
  EditorView.contentAttributes.of({'aria-label':label,...describedBy?{'aria-describedby':describedBy}:{}}),
  EditorView.updateListener.of(u=>{if(u.docChanged)onChange(u.state.doc.toString())})
 ]})
}
