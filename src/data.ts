import { extraLessons } from './extra-lessons'
import { discoveryLessons } from './discovery-lessons'
import { kidLessons } from './kid-lessons'
import { pictureVisuals } from './picture-visuals'
export type Word={en:string;ru:string;picture:string;id:string;visual?:string}
export type Lesson={id:number;title:string;icon:string;color:string;words:Word[];guide?:{tip:string;steps:string[]}}
const names=[
 ['Первые слова','👋','#ffb3a9'],['Домашние животные','🐮','#ffd892'],['Дикие животные','🦁','#ffbf8d'],['Птицы и вода','🦆','#9eddea'],['Вкусная еда','🍎','#ffb4a6'],['Сладости и фрукты','🍓','#ffbad3'],['Природа','🌞','#ffe28d'],['Мир вокруг','🏡','#a5ddcc'],['Цвета','🎨','#c2b9ff'],['Числа 1–5','1️⃣','#a1d9f8'],['Числа 6–10','🔟','#b0e1e1'],['Семья','👨‍👩‍👧','#ffc6a1'],['Тело и лицо','🙋','#ffcfb3'],['Одежда','👕','#b9caff'],['Транспорт','🚗','#ffd09e'],['Вещи в комнате','🛏️','#c6baff'],['Действия 1','🏃','#b4e6b1'],['Действия 2','🎨','#cbb3f9'],['Размер и признаки','📏','#ffda9f'],['Эмоции','😊','#ffc2d1'],['Местоимения','👥','#abe4dc'],['Я вижу...','👀','#a9d9ff'],['У меня есть...','🎒','#ffd69a'],['Описываем мир','✨','#cfb7ff'],['Рассказываю о себе','🌟','#ffccaa']
] as const
const rows=[
 [['Hello','Привет','👋'],['Bye','Пока','🙋'],['Yes','Да','✅'],['No','Нет','❌'],['Thank you','Спасибо','💝']],
 [['Cow','Корова','🐮'],['Dog','Собака','🐶'],['Cat','Кот','🐱'],['Pig','Свинья','🐷'],['Horse','Лошадь','🐴'],['Chicken','Курица','🐔']],
 [['Lion','Лев','🦁'],['Tiger','Тигр','🐯'],['Elephant','Слон','🐘'],['Monkey','Обезьяна','🐵'],['Bear','Медведь','🐻'],['Wolf','Волк','🐺']],
 [['Bird','Птица','🐦'],['Fish','Рыба','🐟'],['Duck','Утка','🦆'],['Frog','Лягушка','🐸'],['Turtle','Черепаха','🐢'],['Whale','Кит','🐳']],
 [['Apple','Яблоко','🍎'],['Banana','Банан','🍌'],['Bread','Хлеб','🍞'],['Milk','Молоко','🥛'],['Water','Вода','💧'],['Cheese','Сыр','🧀']],
 [['Orange','Апельсин','🍊'],['Strawberry','Клубника','🍓'],['Cake','Торт','🎂'],['Ice cream','Мороженое','🍦'],['Egg','Яйцо','🥚'],['Juice','Сок','🧃']],
 [['Sun','Солнце','☀️'],['Moon','Луна','🌙'],['Star','Звезда','⭐'],['Tree','Дерево','🌳'],['Flower','Цветок','🌻'],['Rain','Дождь','🌧️']],
 [['House','Дом','🏠'],['Mountain','Гора','⛰️'],['River','Река','🏞️'],['Sea','Море','🌊'],['Fire','Огонь','🔥'],['Snow','Снег','❄️']],
 [['Red','Красный','🔴'],['Blue','Синий','🔵'],['Green','Зелёный','🟢'],['Yellow','Жёлтый','🟡'],['Black','Чёрный','⚫'],['White','Белый','⚪']],
 [['One','Один','1️⃣'],['Two','Два','2️⃣'],['Three','Три','3️⃣'],['Four','Четыре','4️⃣'],['Five','Пять','5️⃣']],
 [['Six','Шесть','6️⃣'],['Seven','Семь','7️⃣'],['Eight','Восемь','8️⃣'],['Nine','Девять','9️⃣'],['Ten','Десять','🔟']],
 [['Mom','Мама','👩'],['Dad','Папа','👨'],['Brother','Брат','👦'],['Sister','Сестра','👧'],['Grandma','Бабушка','👵'],['Grandpa','Дедушка','👴']],
 [['Hand','Рука','✋'],['Leg','Нога','🦵'],['Head','Голова','🧑'],['Eyes','Глаза','👀'],['Nose','Нос','👃'],['Mouth','Рот','👄']],
 [['Hat','Шапка','🧶'],['T-shirt','Футболка','👕'],['Pants','Штаны','👖'],['Shoes','Ботинки','🥾'],['Coat','Куртка','🧥'],['Socks','Носки','🧦']],
 [['Car','Машина','🚗'],['Bus','Автобус','🚌'],['Train','Поезд','🚂'],['Plane','Самолёт','✈️'],['Ship','Корабль','🚢'],['Bike','Велосипед','🚲']],
 [['Bed','Кровать','🛏️'],['Table','Стол','🟫'],['Chair','Стул','🪑'],['Book','Книга','📚'],['Ball','Мяч','⚽'],['Toy','Игрушка','🧸']],
 [['Run','Бежать','🏃'],['Jump','Прыгать','🤸'],['Walk','Идти','🚶'],['Sleep','Спать','😴'],['Eat','Есть','🍽️'],['Drink','Пить','🥤']],
 [['Play','Играть','🧩'],['Read','Читать','📖'],['Draw','Рисовать','🖍️'],['Sing','Петь','🎤'],['Swim','Плавать','🏊'],['Fly','Летать','🕊️']],
 [['Big','Большой','🐘'],['Small','Маленький','🐭'],['Fast','Быстрый','🏎️'],['Slow','Медленный','🐌'],['Good','Хороший','👍'],['Bad','Плохой','👎']],
 [['Happy','Счастливый','😄'],['Sad','Грустный','😢'],['Angry','Злой','😠'],['Tired','Уставший','🥱'],['Hungry','Голодный','😋']],
 [['I','Я','🙋'],['You','Ты','👉'],['He','Он','👦'],['She','Она','👧'],['We','Мы','👫'],['They','Они','👨‍👩‍👧']],
 [['I see a cow','Я вижу корову','👀🐮'],['I see a dog','Я вижу собаку','👀🐶'],['I see the sun','Я вижу солнце','👀☀️'],['I see a car','Я вижу машину','👀🚗']],
 [['I have a cat','У меня есть кот','🙋🐱'],['I have a ball','У меня есть мяч','🙋⚽'],['I have an apple','У меня есть яблоко','🙋🍎'],['I have a book','У меня есть книга','🙋📚']],
 [['Big cow','Большая корова','🐮📏'],['Red apple','Красное яблоко','🍎🔴'],['Fast car','Быстрая машина','🚗💨'],['Small bird','Маленькая птица','🐦🐣']],
 [['My name is...','Меня зовут...','🙋💬'],['I like to play','Я люблю играть','🙋🧩'],['I can run','Я умею бегать','🙋🏃'],['I am happy','Я счастлив','🙋😄']]
] as const
export const lessons:Lesson[]=rows.map((row,index)=>({id:1001+index,title:names[index][0],icon:names[index][1],color:names[index][2],words:row.map(([en,ru,picture])=>({id:`basic-${index+1}-${en.toLowerCase().replace(/[^a-z]+/g,'-')}`,en,ru,picture}))}))
const more:[string,string,string,[string,string,string][]][]=[
 ['В школе','🏫','#b9d5ff',[['School','Школа','🏫'],['Teacher','Учитель','👩‍🏫'],['Student','Ученик','🧑‍🎓'],['Pencil','Карандаш','✏️'],['Notebook','Тетрадь','📓']]],
 ['Мои игрушки','🧸','#ffe0a7',[['Doll','Кукла','🪆'],['Robot','Робот','🤖'],['Kite','Воздушный змей','🪁'],['Puzzle','Пазл','🧩'],['Teddy bear','Плюшевый мишка','🧸']]],
 ['Фрукты ещё','🍇','#ffbbd0',[['Grapes','Виноград','🍇'],['Pear','Груша','🍐'],['Peach','Персик','🍑'],['Lemon','Лимон','🍋'],['Cherry','Вишня','🍒']]],
 ['Овощи','🥕','#bce9b8',[['Carrot','Морковь','🥕'],['Potato','Картофель','🥔'],['Tomato','Помидор','🍅'],['Corn','Кукуруза','🌽'],['Cucumber','Огурец','🥒']]],
 ['Завтрак','🥞','#ffe0a5',[['Pancake','Блинчик','🥞'],['Butter','Масло','🧈'],['Honey','Мёд','🍯'],['Cereal','Хлопья','🥣'],['Tea','Чай','🍵']]],
 ['Обед','🍲','#ffceb8',[['Soup','Суп','🍲'],['Rice','Рис','🍚'],['Pizza','Пицца','🍕'],['Sandwich','Бутерброд','🥪'],['Salad','Салат','🥗']]],
 ['Морские животные','🐬','#b0e7f5',[['Dolphin','Дельфин','🐬'],['Shark','Акула','🦈'],['Crab','Краб','🦀'],['Octopus','Осьминог','🐙'],['Seal','Тюлень','🦭']]],
 ['Жуки и бабочки','🦋','#e9d5ff',[['Butterfly','Бабочка','🦋'],['Bee','Пчела','🐝'],['Ant','Муравей','🐜'],['Spider','Паук','🕷️'],['Ladybug','Божья коровка','🐞']]],
 ['На ферме','🐑','#caeecb',[['Sheep','Овца','🐑'],['Goat','Коза','🐐'],['Rabbit','Кролик','🐰'],['Donkey','Осёл','🫏'],['Rooster','Петух','🐓']]],
 ['В лесу','🦊','#ffcda9',[['Fox','Лиса','🦊'],['Deer','Олень','🦌'],['Owl','Сова','🦉'],['Squirrel','Белка','🐿️'],['Hedgehog','Ёж','🦔']]],
 ['Погода','🌤️','#b5dffa',[['Cloud','Облако','☁️'],['Wind','Ветер','🌬️'],['Storm','Гроза','⛈️'],['Rainbow','Радуга','🌈'],['Ice','Лёд','🧊']]],
 ['Времена года','🍂','#ffe4af',[['Spring','Весна','🌷'],['Summer','Лето','☀️'],['Autumn','Осень','🍂'],['Winter','Зима','⛄'],['Season','Время года','🗓️']]],
 ['Дни недели','📅','#c6cbff',[['Monday','Понедельник','1️⃣'],['Tuesday','Вторник','2️⃣'],['Wednesday','Среда','3️⃣'],['Thursday','Четверг','4️⃣'],['Friday','Пятница','5️⃣']]],
 ['Выходные','🎈','#ffc3d9',[['Saturday','Суббота','6️⃣'],['Sunday','Воскресенье','7️⃣'],['Weekend','Выходные','🎉'],['Today','Сегодня','📅'],['Tomorrow','Завтра','🌅']]],
 ['В доме','🚪','#d1c6fc',[['Door','Дверь','🚪'],['Window','Окно','🪟'],['Lamp','Лампа','💡'],['Clock','Часы','⏰'],['Mirror','Зеркало','🪞']]],
 ['На кухне','🍽️','#ffd7ab',[['Plate','Тарелка','🍽️'],['Spoon','Ложка','🥄'],['Fork','Вилка','🍴'],['Cup','Чашка','☕'],['Bottle','Бутылка','🍼']]],
 ['В городе','🏙️','#bddbff',[['Street','Улица','🛣️'],['Park','Парк','🌳'],['Shop','Магазин','🏪'],['Hospital','Больница','🏥'],['Library','Библиотека','📚']]],
 ['Места вокруг','🗺️','#aae7d7',[['Zoo','Зоопарк','🦓'],['Beach','Пляж','🏖️'],['Airport','Аэропорт','🛫'],['Museum','Музей','🏛️'],['Playground','Площадка','🛝']]],
 ['Космос','🚀','#cbc8fb',[['Space','Космос','🌌'],['Rocket','Ракета','🚀'],['Planet','Планета','🪐'],['Earth','Земля','🌍'],['Astronaut','Космонавт','👩‍🚀']]],
 ['Фигуры','🔷','#badcff',[['Circle','Круг','🔵'],['Square','Квадрат','🟦'],['Triangle','Треугольник','🔺'],['Heart','Сердце','❤️'],['Diamond','Ромб','🔶']]],
 ['Ещё цвета','🎨','#dfc6fa',[['Pink','Розовый','🩷'],['Purple','Фиолетовый','🟣'],['Brown','Коричневый','🟤'],['Gray','Серый','🩶'],['Gold','Золотой','🥇']]],
 ['Что я делаю','🕺','#c4e8a7',[['Dance','Танцевать','💃'],['Clap','Хлопать','👏'],['Smile','Улыбаться','😃'],['Laugh','Смеяться','😆'],['Listen','Слушать','👂']]],
 ['Помогаю дома','🧹','#bfe3f0',[['Wash','Мыть','🧼'],['Clean','Убирать','🧹'],['Cook','Готовить','🧑‍🍳'],['Open','Открывать','🔓'],['Close','Закрывать','🔒']]],
 ['Противоположности','⚖️','#ffe1bd',[['Hot','Горячий','🔥'],['Cold','Холодный','🧊'],['New','Новый','✨'],['Old','Старый','⌛'],['Long','Длинный','📏']]],
 ['Полезные слова','💬','#bce9df',[['Here','Здесь','📍'],['There','Там','👉'],['Please','Пожалуйста','🙏'],['Sorry','Извини','😔'],['Help','Помоги','🤝']]]
]
more.forEach(([title,icon,color,items],index)=>lessons.push({id:1026+index,title,icon,color,words:items.map(([en,ru,picture])=>({id:`basic-${26+index}-${en.toLowerCase().replace(/[^a-z]+/g,'-')}`,en,ru,picture}))}))
lessons.push(...extraLessons)
lessons.push(...discoveryLessons)
lessons.push(...kidLessons)
export const allWords=lessons.flatMap(l=>l.words)
for(const word of allWords){const group=pictureVisuals[word.id];if(group)word.visual=group}
// An emoji is only a picture when it actually depicts the target. Everything
// else is taught through spoken language and translation, never by guessing.
const clearPictures=new Set(`cow dog cat pig horse chicken lion tiger elephant monkey bear wolf bird fish duck frog turtle whale apple banana bread milk water cheese orange strawberry cake ice cream egg juice sun moon star tree flower rain house mountain sea fire snow red blue green yellow black white one two three four five six seven eight nine ten grandma grandpa nose mouth eyes leg hat t-shirt pants coat socks car bus train plane ship bike bed table chair book ball toy school teacher pencil notebook robot kite grapes pear peach lemon cherry carrot potato tomato corn cucumber butter honey tea soup rice pizza sandwich salad dolphin shark crab octopus seal butterfly bee ant spider ladybug sheep goat rabbit donkey rooster fox deer owl squirrel hedgehog cloud rainbow ice door window clock mirror spoon cup rocket planet earth astronaut circle square triangle heart diamond pink purple brown gray parrot penguin flamingo peacock eagle swan goose turkey raccoon skunk otter beaver badger giraffe zebra hippo rhino camel buffalo bison gorilla kangaroo panda polar bear leopard crocodile moose jellyfish lobster shrimp squid coral rose tulip sunflower cactus mushroom palm pine watermelon eggplant pepper onion garlic broccoli peas coconut kiwi pineapple mango avocado lemon lime chocolate candy donut lollipop pie waffle popcorn pretzel sofa cap scarf dress helicopter motorcycle taxi tram subway scooter ambulance truck tractor umbrella snowman drum guitar violin trumpet flute bell microphone harp accordion paintbrush scissors paper backpack pen tooth tongue ear foot present candle balloon skateboard roller skates suitcase tent flashlight bucket compass`.split(/ (?=[a-z])/))
// Multiword names are added explicitly (splitting a vocabulary list is unsafe).
for(const name of ['ice cream','t-shirt','polar bear','roller skates','fire truck','christmas tree','traffic light','stop sign','bus stop'])clearPictures.add(name)
export function usesLiteralPicture(word:Word){return ['Table','Hat'].includes(word.en)||(clearPictures.has(word.en.toLowerCase())&&word.en!=='Square')}
for(const lesson of lessons){
 if(!lesson.guide)lesson.guide={tip:`Тема «${lesson.title}». Слушай слово, показывай на картинку и повторяй вслух. В конце попробуй назвать все ${lesson.words.length} слова без подсказки.`,steps:['👂 Послушай','🗣️ Повтори','✅ Выбери ответ']}
}

export type Sentence={id:string;before:string;after:string;answer:string;ru:string;picture:string}
export function sentenceText(s:Sentence){return `${s.before} ${s.answer}${s.after}`.trim()}
export function sentenceChoices(s:Sentence,pool:Sentence[]){
 const seen=new Set<string>(),answers:string[]=[]
 const add=(answer:string)=>{const key=answer.trim().toLowerCase();if(!seen.has(key)){seen.add(key);answers.push(answer)}}
 add(s.answer)
 // Prefer words that fit the same frame. Widen the pool only when there are
 // not enough of them, so a phrase never has a single answer option.
 for(const q of pool)if(q.before===s.before&&q.after===s.after)add(q.answer)
 if(answers.length>=3)return answers
 const article=/(?:^|\s)(a|an)$/i.exec(s.before)?.[1].toLowerCase()
 const fits=(answer:string)=>!article||(article==='a'?!/^[aeiou]/i.test(answer):/^[aeiou]/i.test(answer))
 for(const q of pool)if(answers.length<4&&fits(q.answer))add(q.answer)
 return answers
}
const grammarWords=new Set('a an the i you he she it we they me my your his her our their this that these those is are am was were be been being do does did can could will would shall should may might must not no yes in on under near at to of for with and or but here there have has had see likes like let us'.split(' '))
export function practiceSentences(knownWords:Word[],completed:number[]):Sentence[]{
 const vocabulary=[...knownWords,...lessons.filter(l=>completed.includes(l.id)).flatMap(l=>l.words)]
 const known=new Set(vocabulary.map(w=>w.en.toLowerCase())),done=new Set(completed)
 const result:Sentence[]=[]
 const add=(s:Sentence)=>{if(!result.some(x=>sentenceText(x).toLowerCase().replace(/[.!?]/g,'')===sentenceText(s).toLowerCase().replace(/[.!?]/g,'')))result.push(s)}
 // Unlock the sentence structure as well as its vocabulary.
 if(done.has(1022))for(const word of vocabulary){
  const key=word.en.toLowerCase()
  const nouns:Record<string,string>={cat:'кота',dog:'собаку',cow:'корову',bird:'птицу',car:'машину',apple:'яблоко',ball:'мяч',book:'книгу',tree:'дерево',flower:'цветок',horse:'лошадь',rabbit:'кролика',fox:'лису',bear:'медведя',lion:'льва',tiger:'тигра',elephant:'слона',duck:'утку',frog:'лягушку',turtle:'черепаху',banana:'банан',orange:'апельсин',pear:'грушу',robot:'робота',kite:'воздушного змея',pencil:'карандаш',chair:'стул',bus:'автобус',train:'поезд',plane:'самолёт',boat:'лодку'}
  if(nouns[key])add({id:`practice-see-${key}`,before:`I see ${/^[aeiou]/.test(key)?'an':'a'}`,after:'.',answer:key,ru:`Я вижу ${nouns[key]}.`,picture:word.picture})
 }
 if(done.has(1025)||done.has(1161))for(const [en,ru] of [['run','бегать'],['jump','прыгать'],['swim','плавать'],['sing','петь'],['dance','танцевать'],['read','читать'],['draw','рисовать'],['clap','хлопать'],['help','помогать']] as const){if(known.has(en))add({id:`practice-can-${en}`,before:'I can',after:'.',answer:en,ru:`Я умею ${ru}.`,picture:'💬'})}
 if(done.has(1023))for(const [en,ru] of [['ball','мяч'],['book','книга'],['apple','яблоко'],['cat','кот'],['dog','собака'],['robot','робот'],['pencil','карандаш'],['kite','воздушный змей']] as const){if(known.has(en))add({id:`practice-have-${en}`,before:`I have ${/^[aeiou]/.test(en)?'an':'a'}`,after:'.',answer:en,ru:`У меня есть ${ru}.`,picture:'🎒'})}
 // Reuse complete expressions the child has actually finished, including
 // vocabulary not covered by the curated noun templates above.
 for(const lesson of lessons.filter(l=>done.has(l.id)))for(const word of lesson.words){
  if(!/^(I |We |You |He |She |They |The |A |Can |Do |My |It |Let |Good |Thank |How |What |Nice |May |Come |Help |See |Have |Here )/i.test(word.en)||word.en.includes('...')||!word.en.includes(' '))continue
  const parts=word.en.split(/\s+/),last=parts.pop()!,answer=last.replace(/[.!?,]+$/,'')
  if(grammarWords.has(answer.toLowerCase()))continue
  add({id:`learned-phrase-${word.id}`,before:parts.join(' '),answer,after:last.slice(answer.length)||'.',ru:word.ru,picture:'💬'})
 }
 return result
}
const sentenceWords=(text:string)=>text.toLowerCase().replace(/[^a-z' ]+/g,' ').split(/\s+/).filter(Boolean)
export function latestCompletedLesson(completed:number[]):Lesson|undefined{
 const done=new Set(completed)
 // Course order is stable after imports and merges; the last element of
 // completed[] is not, because merging unions two arrays.
 for(let i=lessons.length-1;i>=0;i--)if(done.has(lessons[i].id))return lessons[i]
}
export function sentenceMatchesLesson(s:Sentence,lesson?:Lesson){
 if(!lesson)return false
 const vocabulary=new Set(lesson.words.flatMap(w=>sentenceWords(w.en)).filter(w=>!grammarWords.has(w)))
 if(!vocabulary.size)return false
 const words=sentenceWords(sentenceText(s))
 const content=words.filter(w=>!grammarWords.has(w))
 return (content.length?content:words).some(w=>vocabulary.has(w))
}
export const sentences:Sentence[]=[
 {id:'s1',before:'I see a',after:'.',answer:'cat',ru:'Я вижу кота.',picture:'🐱'},
 {id:'s2',before:'I see a',after:'.',answer:'dog',ru:'Я вижу собаку.',picture:'🐶'},
 {id:'s3',before:'I have a',after:'.',answer:'ball',ru:'У меня есть мяч.',picture:'⚽'},
 {id:'s4',before:'I have a',after:'.',answer:'book',ru:'У меня есть книга.',picture:'📚'},
 {id:'s5',before:'The sun is',after:'.',answer:'yellow',ru:'Солнце жёлтое.',picture:'☀️'},
 {id:'s6',before:'The apple is',after:'.',answer:'red',ru:'Яблоко красное.',picture:'🍎'},
 {id:'s7',before:'I can',after:'.',answer:'run',ru:'Я умею бегать.',picture:'🏃'},
 {id:'s8',before:'I can',after:'.',answer:'swim',ru:'Я умею плавать.',picture:'🏊'},
 {id:'s9',before:'The bird can',after:'.',answer:'fly',ru:'Птица умеет летать.',picture:'🐦'},
 {id:'s10',before:'I am',after:'.',answer:'happy',ru:'Я счастлив.',picture:'😄'}
]
