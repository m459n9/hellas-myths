"use strict";
// Ordered like journeys, with stable collection keys independent of dialogue order.
// A digit selects a quadrant in a landscape atlas. A plain name is a full-size plate.
const album = (() => {
  const chaptersArt = [
    [
      [
        "origins0",
        "Свет из мрака",
        "Ночь и Эреб сошлись в первозданной тьме. От них родились сияющий Эфир и День.",
      ],
      [
        "origins1",
        "Звёздный свод",
        "Гея породила равное себе по величине Небо. Так Уран простёрся над Землёй.",
      ],
      [
        "origins2",
        "Хребты Земли",
        "Из недр Геи поднимаются горы. В их лесистых ущельях поселятся нимфы.",
      ],
      [
        "gaia",
        "Море без берегов",
        "Гея дала жизнь Понту. Теперь у мира есть небо, горы и море.",
      ],
    ],
    [
      [
        "origins3",
        "Серп Геи",
        "Уран прячет детей в недрах Земли. Из всех сыновей только Крон решается взять серп из рук матери.",
      ],
      [
        "titans0",
        "Засада",
        "Крон ждёт, пока отец спустится к Гее. Уран ещё не знает о замысле сына.",
      ],
      [
        "titans1",
        "Падение Урана",
        "Крон оскопил Урана серпом. Кровь Неба упала на Землю, а отсечённая плоть попала в море.",
      ],
      [
        "sea",
        "Рождённая из пены",
        "На волнах к Кипру приплыла Афродита. Там, где её ноги коснулись берега, выросла трава.",
      ],
    ],
    [
      [
        "titans2",
        "Тайна Крита",
        "Крон проглатывал каждого из своих детей. Рея успела спрятать младшего сына, Зевса, в пещере.",
      ],
      [
        "titans3",
        "Громче плача",
        "Куреты ударяют мечами о щиты. За звоном бронзы Крон не услышит младенца.",
      ],
      [
        "thunder0",
        "Подмена",
        "Рея пеленает тяжёлый камень. Даже на руках отца свёрток должен казаться ребёнком.",
      ],
      [
        "rhea",
        "Обманутый отец",
        "Крон принял камень за новорождённого сына и проглотил его. А Зевс остался расти на Крите.",
      ],
      [
        "thunder1",
        "Братья и сёстры",
        "Зелье Метиды заставило Крона извергнуть проглоченное. Теперь Зевсу есть с кем выступить против отца.",
      ],
    ],
    [
      [
        "thunder2",
        "Сломанные оковы",
        "Зевс освободил сторуких великанов. В битве с титанами каждая из этих рук сможет метнуть камень.",
      ],
      [
        "thunder3",
        "Война титанов",
        "Циклопы дали Зевсу молнии. Под ударами громовержца и градом камней войско Крона отступило.",
      ],
      [
        "olympus0",
        "Последний вызов",
        "Даже после победы над титанами власть Зевса шаталась. Теперь повержен и огнедышащий Тифон.",
      ],
    ],
    [
      [
        "olympus1",
        "Три жребия",
        "Зевсу досталось небо, Посейдону море, Аиду царство мёртвых. Земля осталась общей.",
      ],
      [
        "olympus2",
        "Совет на Олимпе",
        "У каждого из богов свои почести и владения. Здесь, на Олимпе, их интересы сталкиваются.",
      ],
      [
        "olympus3",
        "Дар Афины",
        "Из скалы пробилась первая олива. За дерево, которое даст людям пищу и масло, город выберет Афину.",
      ],
    ],
    [
      [
        "fire0",
        "Хитрость в Меконе",
        "Прометей спрятал кости под блестящим жиром, а мясо прикрыл невзрачной оболочкой. Какую долю выберет Зевс?",
      ],
      [
        "fire1",
        "Искра в стебле",
        "Зевс скрыл огонь от смертных. Прометей вынес тлеющий уголь в сердцевине полого стебля.",
      ],
      [
        "fire2",
        "Первый очаг",
        "Одна искра разгорелась у людей в руках. Прометею ещё предстоит ответить перед Зевсом за этот дар.",
      ],
    ],
    [
      [
        "fire3",
        "Дар с Олимпа",
        "Гермес привёл Пандору в дом Эпиметея. Тот забыл, что брат предостерегал его от подарков Зевса.",
      ],
      [
        "seeds0",
        "На дне сосуда",
        "Беды вырвались из пифоса и разлетелись по свету. Когда крышка захлопнулась, внутри осталась Надежда.",
      ],
      [
        "seeds1",
        "После потопа",
        "Девкалион и Пирра пережили потоп в деревянном ларце. Над водой показался Парнас.",
      ],
      [
        "seeds2",
        "Кости матери",
        "Супруги поняли слова оракула. Мать всего живого — Земля, её кости — камни. Из брошенных за спину камней встали люди.",
      ],
    ],
    [
      [
        "seeds3",
        "Нарцисс",
        "Когда Персефона потянулась за цветком, земля разверзлась. На колеснице из глубины поднялся Аид.",
      ],
      [
        "spring0",
        "Свидетель",
        "Солнце видит всё, что происходит на земле. От Гелиоса Деметра узнаёт, куда исчезла её дочь.",
      ],
      [
        "spring1",
        "Зерно граната",
        "Аид дал Персефоне зерно граната. Вкусив пищу мёртвых, она должна будет возвращаться в подземный мир.",
      ],
      [
        "spring2",
        "Встреча",
        "Деметра обняла дочь, и земля вновь принесла плоды. Но треть каждого года Персефона будет проводить у Аида.",
      ],
    ],
    [
      [
        "spring3",
        "Песнь перед Аидом",
        "Музыка Орфея тронула владык мёртвых. Эвридике позволили следовать за мужем к свету.",
      ],
      [
        "gorgon0",
        "Последний взгляд",
        "У самого выхода Орфей обернулся слишком рано. Ещё мгновение он видел Эвридику, и тьма сомкнулась.",
      ],
    ],
    [
      [
        "gorgon1",
        "Совет Афины",
        "Взгляд Медузы превращает живых в камень. Персей сможет увидеть горгону в полированной бронзе.",
      ],
      [
        "gorgon2",
        "Отражение",
        "Не глядя Медузе в глаза, Персей направил удар по отражению в щите. Даже отсечённая голова сохранила свою силу.",
      ],
      [
        "gorgon3",
        "На скале",
        "Персей одолел морское чудовище. Андромеду, прикованную в расплату за хвастовство матери, можно освободить.",
      ],
    ],
    [
      [
        "lion",
        "В логове льва",
        "Палица не пробила шкуру. Перекрыв один из выходов, Геракл настиг Немейского льва и сдавил ему горло.",
      ],
      [
        "hydra",
        "Факел Иолая",
        "Геракл сбивал головы, Иолай прижигал раны. Вдвоём они остановили рост новых голов.",
      ],
      [
        "labors0",
        "Золотые рога",
        "Целый год Геракл шёл за священной ланью Артемиды. К Эврисфею её надо привести живой.",
      ],
      [
        "boar",
        "В глубоком снегу",
        "Геракл загнал Эриманфского вепря в сугробы, связал живым и принёс в Микены. Эврисфей в страхе скрылся в бронзовом сосуде.",
      ],
      [
        "labors1",
        "Две реки",
        "Геракл изменил течение рек. Вода унесла навоз со скотного двора Авгия за один день.",
      ],
      [
        "labors2",
        "Над Стимфалом",
        "Медные трещотки Афины вспугнули птиц. Над открытой водой Геракл смог достать их стрелами.",
      ],
      [
        "cretanbull",
        "Критский бык",
        "Белый бык Посейдона опустошал Крит. Геракл укротил его живым и доставил в Микены.",
      ],
      [
        "mares",
        "Кони Диомеда",
        "На берегу Геракл поручил кобылиц Абдеру и повернул навстречу бистонам. Пока шёл бой, кобылицы уволокли Абдера и погубили его.",
      ],
      [
        "hippolyta",
        "Пояс Ипполиты",
        "Гера подняла ложную тревогу. Увидев вооружённых амазонок, Геракл решил, что Ипполита его обманула. Он убил царицу и забрал пояс.",
      ],
      [
        "labors3",
        "Стадо Гериона",
        "За этими коровами Геракл ходил на край света. Он вернулся с десятым трофеем, но служба ещё не окончена.",
      ],
      [
        "vault",
        "На плечах Геракла",
        "Атлант ушёл за золотыми яблоками Гесперид. Пока титан в саду, всю тяжесть неба держит смертный.",
      ],
      [
        "hound",
        "Страж на свету",
        "Геракл сумел вывести трёхглавого Кербера из подземного мира без оружия. По уговору с Аидом пёс вернётся к воротам.",
      ],
    ],
    [
      [
        "argo0",
        "Между Симплегадами",
        "Голубка пролетела между скалами. За ней успел проскользнуть и «Арго», прежде чем каменные стены сошлись.",
      ],
      [
        "argo1",
        "Обещание Медеи",
        "Медея дала Ясону средство от огня и железа. Защита продлится всего один день.",
      ],
      [
        "argo2",
        "Огненная пахота",
        "Ясон запряг огнедышащих быков и вспахал поле. В борозды легли зубы дракона.",
      ],
      [
        "argo3",
        "Урожай воинов",
        "Из зубов выросли вооружённые люди. Брошенный Ясоном камень заставил их обернуть оружие друг против друга.",
      ],
      [
        "fleece0",
        "Змей уснул",
        "Под заклинание Медеи смежились глаза неусыпного стража. Путь к золотому руну свободен.",
      ],
      [
        "fleece1",
        "Золотое руно",
        "Ясон уносит руно с дуба к кораблю. Для Медеи путь на «Арго» означает разрыв с отцом и родиной.",
      ],
    ],
    [
      [
        "fleece2",
        "Клубок Ариадны",
        "Как найти дорогу обратно, если каждый поворот похож на предыдущий? Дочь Миноса вручает Тесею нить.",
      ],
      [
        "fleece3",
        "Дорога вглубь",
        "Один конец нити остался у входа. Теперь Тесей может ступить в самое сердце Лабиринта.",
      ],
      [
        "crete0",
        "В сердце Лабиринта",
        "Тесей одолел Минотавра в схватке без меча. Но победить чудовище было только половиной дела.",
      ],
      [
        "crete1",
        "На выход",
        "Нить привела Тесея и его спутников к свету. У двери их ждала Ариадна.",
      ],
      [
        "crete2",
        "Чёрный парус",
        "Сын возвращался живым, но забыл сменить парус. С высоты скалы Эгей увидел условный знак гибели Тесея.",
      ],
      [
        "crete3",
        "Пустое небо",
        "Дедал оглянулся в поисках сына. Там, где только что летел Икар, кружились перья.",
      ],
    ],
    [
      [
        "thebes0",
        "На распутье",
        "На узкой дороге Эдип встретил колесницу. Он ещё не знает, кто этот властный старик.",
      ],
      [
        "thebes1",
        "Загадка Сфинкс",
        "Эдип узнал в существе на четырёх, двух и трёх ногах человека. Дорога в Фивы открыта.",
      ],
      [
        "thebes2",
        "Два свидетеля",
        "Рассказы пастухов сошлись. Ребёнок, которого бросили в горах, и царь, разыскивающий убийцу Лая, — один человек.",
      ],
    ],
    [
      [
        "thebes3",
        "Яблоко раздора",
        "Золотое яблоко предназначено прекраснейшей. Три богини требуют его, а решить спор предстоит смертному.",
      ],
      [
        "paris0",
        "Суд Париса",
        "Парис отдаёт яблоко Афродите. В обмен она обещала ему Елену, жену спартанского царя Менелая.",
      ],
      [
        "paris1",
        "Подмена у алтаря",
        "Артемида уносит Ифигению, оставив на её месте лань. Так царевна спасается в этой версии мифа.",
      ],
    ],
    [
      [
        "paris2",
        "Шлем Гектора",
        "Сын испугался конского гребня на шлеме. Гектор снимает шлем, и на миг у ворот Трои стоит просто отец.",
      ],
      [
        "paris3",
        "Щит Ахилла",
        "Фетида принесла сыну новые доспехи Гефеста. На щите уместился целый мир, и война в нём соседствует с мирной жизнью.",
      ],
      [
        "troy0",
        "Поединок у стен",
        "Ахилл отомстил за Патрокла. Гектор пал у стен города, который защищал.",
      ],
      [
        "troy1",
        "В шатре врага",
        "Приам просит убийцу своего сына вспомнить собственного отца. Прежде чем заговорить о выкупе, они плачут вместе.",
      ],
    ],
    [
      [
        "troy2",
        "Деревянный конь",
        "Отборные воины укрылись внутри коня. Остальной флот должен создать видимость отплытия.",
      ],
      [
        "troy3",
        "Чужие голоса",
        "Елена подражала голосам жён ахейцев. Одиссей удержал товарищей от ответа, который выдал бы всех.",
      ],
      [
        "gates0",
        "Ночные ворота",
        "Отряд вышел из коня и открыл ворота вернувшемуся войску. То, чего не смогла осада, сделала хитрость.",
      ],
      [
        "gates1",
        "Камешек Афины",
        "Афина голосует за Ореста. При равенстве голосов он будет оправдан, а спор о кровной мести решит суд.",
      ],
    ],
    [
      [
        "gates2",
        "Отплытие",
        "Те, кто вкусил лотос, забыли о доме. Одиссею пришлось силой вернуть их на корабль.",
      ],
      [
        "gates3",
        "Вино Марона",
        "В пещеру незнакомца Одиссей взял мех с крепким вином. Этот подарок жреца Марона спасёт ему жизнь.",
      ],
      [
        "cyclops0",
        "Имя для великана",
        "Полифем выпил вино и спросил имя гостя. Одиссей назвал себя Никем.",
      ],
      [
        "cyclops1",
        "В темноте пещеры",
        "Спутники повернули раскалённый кол в единственном глазу циклопа. На крик о помощи соседи услышат, что его губит Никто.",
      ],
      [
        "cyclops2",
        "Под брюхом барана",
        "Слепой Полифем ощупывает спины животных. Пленники держатся за шерсть снизу.",
      ],
    ],
    [
      [
        "cyclops3",
        "Единственный корабль",
        "Из гавани лестригонов вырвался только корабль Одиссея. Впереди остров волшебницы Кирки.",
      ],
      [
        "circe0",
        "Белый цветок",
        "У травы моли чёрный корень и белый цветок. С даром Гермеса Одиссей сможет противостоять чарам Кирки.",
      ],
      [
        "circe1",
        "Предсказание Тиресия",
        "Среди теней Одиссей выслушал прорицателя. Шанс вернуться домой зависит от того, пощадят ли люди стада Гелиоса.",
      ],
      [
        "circe2",
        "Воск для гребцов",
        "Уши гребцов залеплены воском. Одиссей хочет услышать песню сам, поэтому велит привязать себя к мачте.",
      ],
      [
        "circe3",
        "Песнь сирен",
        "Одиссей рвётся к сиренам, но гребцы не слышат ни песни, ни приказов. Они лишь туже затягивают верёвки.",
      ],
      [
        "ithaca0",
        "Цена прохода",
        "Одиссей увёл корабль от водоворота Харибды. Из пещеры на другом берегу Скилла забрала шестерых.",
      ],
    ],
    [
      [
        "ithaca1",
        "Ночная работа",
        "Пенелопа распускает то, что соткала за день. Пока погребальное полотно для Лаэрта не готово, выбор мужа можно отложить.",
      ],
      [
        "ithaca2",
        "Отец и сын",
        "В хижине Евмея Телемах наконец узнал отца. Теперь они вместе подготовят возвращение во дворец.",
      ],
      [
        "ithaca3",
        "Двенадцать секир",
        "Одиссей натянул свой лук. Стрела прошла сквозь весь ряд секир, и женихи поняли, кого приняли за нищего.",
      ],
      [
        "bed",
        "Тайна оливы",
        "Ложе супругов вырезано из живой оливы. По тому, как чужестранец возразил против переноса кровати, Пенелопа узнала мужа.",
      ],
      [
        "orchard",
        "Сад Лаэрта",
        "Одиссей перечислил деревья, полученные в детстве. Эти воспоминания убедили Лаэрта, что перед ним его сын.",
      ],
    ],
  ];
  const all = chaptersArt.flatMap((group, chapter) =>
    group.map(([id, title, body], beat) => ({
      chapter,
      beat,
      id,
      title,
      body,
    })),
  );
  // The three other playable modes already own their dialogue and sources.
  const extraNames = [
    "Большие путешествия",
    "На перепутье",
    "Прогулка Гермеса",
  ];
  const extraBody = [
    "Гефест выковал топор. Его ждут у реки Тритон, где Зевсу предстоит необычное рождение дочери.",
    "Гефест добрался до Зевса. На берегу Тритона станет ясно, что случилось с дочерью Метиды.",
    "Афина вышла из головы Зевса уже в доспехах и с оружием.",
    "Сизиф рассказал речному богу Асопу, кто похитил его дочь. За разглашение тайны Зевс послал к царю Смерть.",
    "Сизиф сковал Танатоса. Пока Смерть в плену, люди не могут умереть.",
    "Камень выскользнул у самой вершины. Сизифу придётся спуститься за ним и начать всё сначала.",
    "Аталанта первой ранила Калидонского вепря. Мелеагр отдал ей шкуру зверя, чем разгневал родичей.",
    "Меланион получил от Афродиты золотые яблоки. Он знает, чем отвлечь самую быструю охотницу.",
    "Аталанта замешкалась, подбирая яблоки. Меланион успел пересечь черту раньше неё.",
    "Ахилл преследует Гектора. Трижды герои обежали стены Трои.",
    "Зевс взвесил два смертных жребия. Чаша Гектора опустилась, и Аполлон покинул его.",
    "Гектор позвал брата, но рядом никого не было. За Деифоба он принял богиню Афину.",
    "Рана от клыка вепря зажила. Годы спустя шрам выдаст Одиссея тому, кто знал его с детства.",
    "Одиссей вошёл в свой дом в облике нищего и отвернулся от огня. Он не хочет, чтобы его узнали раньше времени.",
    "Эвриклея нащупала знакомый шрам. Нога выскользнула из её рук, и медный таз опрокинулся.",
    "Пифия начинает молитву с Земли. У Эсхила оракул переходит от Геи к Фемиде, от неё к Фебе и лишь затем к Аполлону.",
    "Золотые таблички подсказывали умершему, как найти источник Памяти и что сказать его стражам.",
    "Несмотря на запрет Креонта, Антигона совершила обряд над телом брата.",
    "Навплий зажёг на мысе ложный огонь. Возвращавшиеся из Трои моряки приняли опасные скалы за пристань.",
    "Вещи из корзины помогли Креусе узнать в Ионе сына, которого она оставила младенцем.",
    "Гипермнестра ослушалась отца и пощадила Линкея. Их потомки продолжили царский род Аргоса.",
    "Полиид увидел, как змея вернула к жизни другую змею. Той же травой он оживил Главка.",
    "При разделе Пелопоннеса Кресфонт бросил в воду жребий из глины. Он растворился, и Мессения досталась хитрецу.",
    "В память о скорби Деметры её почитали в Аркадии в чёрном одеянии. Среди даров богине были плоды, мёд и шерсть.",
    "Рея выбрала тяжёлый камень. Отец не должен догадаться, что сына в свёртке нет.",
    "Куреты прикрыли шумом оружия плач маленького Зевса. Так они помогли Рее спасти сына.",
    "Геката услышала крик Персефоны, но не видела похитителя. Вместе с Деметрой она ищет того, кто всё видел.",
    "Персефона рассказала матери о зёрнышке граната. Теперь Деметра понимает, почему дочь не может остаться навсегда.",
    "Иолай отвечал за огонь. Именно из-за его помощи Эврисфей отказался засчитать Гераклу победу над гидрой.",
    "Геракл потребовал у Авгия обещанную долю стада. Из-за этой сделки Эврисфей отказался засчитать ещё один подвиг.",
    "Андромаха указала Гектору слабое место у смоковницы. Он выслушал жену, но вернулся в бой.",
    "Ребёнок испугался гребня на шлеме отца. Гектор отложил шлем и поднял сына на руках.",
    "Эвриклея уверяет Пенелопу, что узнала хозяина по шраму. Царице нужно собственное доказательство.",
    "Пенелопа приказала вынести супружеское ложе. Только Одиссей мог знать, что одна ножка уходит корнями в землю.",
  ];
  const extras =
    "smith0 smith1 smith2 smith3 sisyphus0 sisyphus1 sisyphus2 sisyphus3 stadium0 stadium1 stadium2 stadium3 scar0 scar1 scar2 scar3 wander0 wander1 wander2 wander3 returns0 returns1 returns2 returns3 witnesses0 witnesses1 witnesses2 witnesses3 vows0 vows1 vows2 vows3 nurse olive"
      .split(" ")
      .map((id, n) => {
        let title, source, dialog, earned, group, beat;
        if (n < 15) {
          group = 0;
          beat = n;
          const path = paths[Math.floor(n / 3)],
            leg = path.legs[n % 3];
          title = leg[1];
          source = path.source;
          dialog = [
            ["До встречи", leg[6]],
            ["Развязка", leg[7]],
          ];
          earned = save.trails?.[Math.floor(n / 3)]?.passed?.includes(n % 3);
        } else if (n < 24) {
          group = 2;
          beat = n - 15;
          const r = regions[beat];
          title = r.name;
          source = r.source;
          dialog = [
            [r.speaker, r.hello],
            [r.speaker, r.end],
          ];
          earned = save.explore?.done?.[beat];
        } else {
          group = 1;
          beat = n - 24;
          const f = forks[Math.floor(beat / 2)],
            branch = f.branches[beat % 2];
          title = branch[0];
          source = f.source;
          dialog = [
            [branch[2], branch[6]],
            [f.player, branch[7]],
            ["После встречи", branch[8]],
          ];
          earned = save.forks?.[beat];
        }
        return {
          id,
          title,
          source,
          body: extraBody[n],
          dialog,
          earned,
          chapter: chapters.length + group,
          beat,
        };
      });
  for (const a of dramas.all) {
    echoes[a.id] = a.echo;
    const ix = all.findIndex(
      (o) => o.chapter === a.chapter && o.beat === a.beat,
    );
    all.splice(ix + (a.side === "after" ? 1 : 0), 0, a);
  }
  all.push(...extras);
  const groupName = (i) =>
    i < chapters.length
      ? "Глава " + roman(i) + "　·　" + chapters[i].title
      : extraNames[i - chapters.length];
  function sideScene(group, beat) {
    const a = extras.find(
      (item) => item.chapter === chapters.length + group && item.beat === beat,
    );
    showPlate(a);
  }
  function showPlate(a) {
    const host = $("roads"),
      image = art(a, true);
    const fresh = !unlocked(a);
    if (fresh) {
      known.add(a.id);
      persist();
    }
    const scene = document.createElement("div");
    scene.className = "sidePlate";
    scene.dataset.memory = a.id;
    const note = document.createElement("span");
    note.textContent =
      (stored
        ? fresh
          ? "◆　Добавлено в альбом"
          : "◆　В альбоме"
        : "◆　До закрытия игры") +
      "　·　" +
      count();
    scene.append(image, note);
    host.prepend(scene);
    scene.onclick = () => scene.classList.toggle("artOnly");
  }

  const storage = "hellas-plates-1";
  let known = new Set(),
    stored = true;
  function read() {
    try {
      const data = JSON.parse(localStorage.getItem(storage) || "[]");
      if (Array.isArray(data))
        for (const item of all) if (data.includes(item.id)) known.add(item.id);
    } catch {
      stored = false;
    }
  }
  function persist() {
    try {
      read();
      localStorage.setItem(storage, JSON.stringify([...known]));
      stored = true;
    } catch {
      stored = false;
    }
  }
  read();
  // Restore only achievements implied by an older checkpoint. A stage in progress
  // does not count unless it has already reached its follow-up question.
  for (const a of all) {
    // Older checkpoints prove only the original eight victories.
    if (["boar", "cretanbull", "mares", "hippolyta"].includes(a.id)) continue;
    const s = save.stages?.[a.chapter];
    const required = a.unlockBeat ?? a.beat;
    if (
      a.earned ||
      save.done.includes(a.chapter) ||
      s?.step > required ||
      (s?.step === required && s?.turn)
    )
      known.add(a.id);
  }
  if (known.size) persist();
  const count = () => known.size + " из " + all.length;
  const unlocked = (a) => known.has(a.id);
  const asset = (a) => file("memory-" + a.id.replace(/[0-3]$/, "") + ".webp");
  function atmosphere(el, a) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const mode = /^(vault|origins|titans|gaia|thunder)/.test(a.id)
      ? "stars"
      : /^(sea|argo|cyclops|circe|returns|wander|fleece)/.test(a.id)
        ? "sea"
        : /^(spring|olive|orchard|seeds|nurse|vows)/.test(a.id)
          ? "leaves"
          : /^(fire|troy|gates|hydra|smith|olympus|paris)/.test(a.id)
            ? "embers"
            : "dust";
    const layer = document.createElement("div");
    layer.className = "plateAir " + mode;
    layer.setAttribute("aria-hidden", "true");
    const shift = a.id.charCodeAt(0) + a.beat * 13;
    for (let i = 0; i < 34; i++) {
      const spark = document.createElement("i");
      spark.style.cssText =
        "left:" +
        ((i * 73 + shift) % 100) +
        "%;top:" +
        (mode === "sea" ? 42 + ((i * 17) % 35) : (i * 17 + shift) % 82) +
        "%;--drift:" +
        (((i * 107) % 139) - 56) +
        "px;animation-delay:-" +
        ((i * 1.68) % 6) +
        "s;animation-duration:" +
        (3 + (i % 7)) +
        "s;scale:" +
        (0.35 + ((i * 47) % 80) / 80);
      layer.append(spark);
    }
    el.append(layer);
  }
  function art(a, motion = false) {
    const wrap = document.createElement("div"),
      img = new Image();
    wrap.className = "plateArt";
    img.alt = a.title;
    img.draggable = false;
    const q = a.id.match(/[0-3]$/);
    if (q) {
      img.className = "quadrant";
      img.style[q[0] % 2 ? "right" : "left"] = "-1.25%";
      img.style[q[0] > 1 ? "bottom" : "top"] = "-1.25%";
    }
    img.src = asset(a);
    wrap.append(img);
    if (motion) atmosphere(wrap, a);
    return wrap;
  }
  const chapterTag = (a) => groupName(a.chapter);
  function current() {
    return all.find(
      (a) => !a.inset && a.chapter === index && a.beat === beatNo,
    );
  }
  let warm;
  function prepare() {
    const a = current();
    if (!a) return;
    warm = new Image();
    warm.src = asset(a);
  }
  // Where the first line already tells the story, give it the illustration.
  // Keep an independent beat when the dialogue jumps ahead in time or location.
  function award(after) {
    const a = current();
    if (!a) return after;
    g.plateNew = !known.has(a.id);
    if (g.plateNew) {
      known.add(a.id);
      persist();
    }
    // If the player skipped a conversation, keep its interlude available
    // immediately after completing the host task, just as on a later reload.
    const inset = dramas.all[a.chapter];
    if (
      !standaloneScene &&
      (inset?.unlockBeat ?? inset?.beat) === a.beat &&
      !known.has(inset.id)
    ) {
      known.add(inset.id);
      persist();
    }
    if (!after) return "@plate";
    // Return the children before Zeus counts his family in the illustration.
    if (a.id === "thunder1" && after.includes("~2.12"))
      return after.replace("~2.12", "~2.12|@plate");
    const separate = [
      "vault",
      "boar",
      "cretanbull",
      "mares",
      "hippolyta",
      "labors2",
      "labors3",
      "troy0",
      "gates0",
      "gates2",
      "hydra",
      "olympus2",
      "origins3",
      "argo2",
    ];
    if (
      separate.includes(a.id) ||
      after.startsWith("@") ||
      after.startsWith("~")
    )
      return "@plate|" + after;
    return "@paint " + after;
  }
  function explain() {
    scene.start = t;
    if ($("plateNote")) {
      $("plateNote").remove();
      return;
    }
    const a = scene.inset || current(),
      note = document.createElement("aside");
    note.id = "plateNote";
    const line = scene.inset
      ? null
      : scene.original || dialogueOf(index, beatNo)[0];
    note.innerHTML =
      "<button aria-label='Закрыть'>×</button><h3>" +
      a.title +
      "</h3><p>" +
      a.body +
      "</p>";
    if (line && line.text !== scene.line.text) {
      const quote = document.createElement("p");
      quote.textContent = lineName(line) + "　·　" + line.text;
      note.append(quote);
    }
    const cause = document.createElement("p");
    cause.textContent = echoes[a.id].reason;
    note.append(cause);
    const source = document.createElement("small");
    source.textContent =
      a.source || insertScenes[step.kind]?.source || ch.source;
    note.append(source);
    note.querySelector("button").onclick = explain;
    $("film").append(note);
  }
  function hide() {
    $("plateNote")?.remove();
    $("plateLayer").replaceChildren();
    $("film").classList.remove("artOnly", "illustrated");
  }
  function display(line) {
    const a = current();
    const e = echoes[a.id];
    scene = {
      plate: true,
      start: t,
      line: line || { id: "n", text: e.name + " — " + e.speech },
    };
    $("film").className = "illustrated";
    $("script").classList.remove("live");
    $("bust").replaceChildren();
    $("slate").hidden = true;
    $("plateLayer").replaceChildren(art(a, true));
    $("caption").textContent = chapterTag(a);
    $("film").classList.toggle("withLine", !!line);
    $("plateTitle").textContent = a.title;
    $("who").textContent = line ? lineName(line) : a.title;
    $("speech").style.fontSize = scene.line.text.length > 130 ? "22px" : "";
    $("speech").textContent = line?.quote
      ? "«" + line.text.replace(/,$/, "…") + "»"
      : scene.line.text;
    $("source").textContent =
      (stored
        ? g.plateNew
          ? "◆  Добавлено в альбом"
          : "◆  В альбоме"
        : "◆  Только до закрытия игры") +
      "　·　" +
      count();
    if (line?.quote)
      $("source").textContent += "　·　Цитата из главы " + roman(a.chapter);
    $("plateToggle").textContent = "Без текста";
    voice();
  }
  function toggle() {
    if ($("plateNote")) explain();
    const on = $("film").classList.toggle("artOnly");
    $("plateToggle").textContent = on ? "Вернуть текст" : "Без текста";
    scene.start = t;
  }
  const pageSize = 8;
  let origin,
    page = 0,
    filter = -1,
    only = false,
    focus = null;
  const list = () =>
    all.filter(
      (a) => (filter === -1 || a.chapter === filter) && (!only || unlocked(a)),
    );
  function open() {
    read();
    origin = state;
    setState("album");
    filter = -1;
    only = false;
    page = 0;
    grid();
  }
  function close() {
    if (focus) return grid(focus);
    if (origin === "pause") {
      setState("field");
      pause();
    } else if (origin === "itinerary") itinerary.resume();
    else if (origin === "finish") ending();
    else contents();
  }
  function grid(previous) {
    focus = null;
    const items = list(),
      max = Math.max(1, Math.ceil(items.length / pageSize));
    if (previous) page = Math.floor(items.indexOf(previous) / pageSize);
    page = clamp(page, 0, max - 1);
    $("overlay").innerHTML = `<div class="albumPage"><div class="albumHead">
    <div><div class="cap">Книга Эллады　 /　 Открыто ${count()}</div><h2>Альбом событий</h2></div>
    <button class="primary" id="makeBook" onclick="folio.open()" ${all.some(unlocked) ? "" : "disabled"}>Собрать книгу</button><button id="albumBack">‹　${origin === "pause" ? "К паузе" : origin === "finish" ? "К финалу" : "К оглавлению"}</button></div>
    <div class="albumBar"><select id="albumFilter" aria-label="Глава"><option value="-1">Все события</option>${[...chapters, ...extraNames].map((_, i) => `<option value="${i}">${groupName(i)} (${all.filter((a) => a.chapter === i && unlocked(a)).length}/${all.filter((a) => a.chapter === i).length})</option>`).join("")}</select>
    <button id="albumOnly" aria-pressed="${only}">${only ? "✓　" : ""}Только открытые</button>
    <span>${stored ? "Новые иллюстрации открываются по ходу игры" : "Прогресс альбома хранится только до закрытия игры"}</span></div>
    <div class="albumGrid" id="albumGrid"></div>
    <div class="albumNav"><button id="albumPrev" ${page ? "" : "disabled"}>←　Назад</button><span>${page + 1}　/　${max}</span><button id="albumNext" ${page + 1 === max ? "disabled" : ""}>Далее　→</button></div></div>`;
    const gridNode = $("albumGrid");
    if (!items.length)
      gridNode.innerHTML =
        '<p class="albumEmpty">Здесь появятся иллюстрации после прохождения эпизодов. Выберите другую главу или покажите все события.</p>';
    for (const a of items.slice(page * pageSize, (page + 1) * pageSize)) {
      const b = document.createElement("button");
      b.dataset.entry = a.id;
      b.disabled = !unlocked(a);
      b.innerHTML = `<small>${a.dialog ? chapterTag(a) + "　·　" + (a.beat + 1) : "Глава " + roman(a.chapter) + "　·　Эпизод " + (a.beat + 1)}</small><strong>${b.disabled ? "Ещё не открыто" : a.title}</strong>`;
      if (!b.disabled) {
        b.prepend(art(a));
        b.onclick = () => view(a);
      } else {
        const seal = document.createElement("div");
        seal.className = "plateSeal";
        seal.innerHTML =
          '<svg width="36" height="42" viewBox="0 0 32 38" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M7 16V11a9 9 0 1 1 18 0v5"/><rect x="3" y="16" width="26" height="19" rx="4"/><path stroke-width="3" d="M16 23v6"/></svg>';
        b.prepend(seal);
      }
      gridNode.append(b);
    }
    $("albumFilter").value = filter;
    $("albumFilter").onchange = (e) => {
      filter = +e.target.value;
      page = 0;
      grid();
      $("albumFilter").focus();
    };
    $("albumOnly").onclick = () => {
      only = !only;
      page = 0;
      grid();
    };
    $("albumPrev").onclick = () => move(-1);
    $("albumNext").onclick = () => move(1);
    $("albumBack").onclick = close;
    if (previous)
      gridNode
        .querySelector('[data-entry="' + previous.id + '"]')
        ?.focus({ preventScroll: true });
  }
  function move(n) {
    if (!focus) {
      page += n;
      return grid();
    }
    const arr = list().filter(unlocked);
    const next = arr[arr.indexOf(focus) + n];
    if (next) view(next, $("albumViewer").classList.contains("artOnly"));
  }
  function lines() {
    const panel = $("albumLines");
    panel.hidden = !panel.hidden;
    $("albumRead").setAttribute("aria-expanded", !panel.hidden);
    if (panel.hidden) return;
    const a = focus,
      b = journeys[a.chapter]?.[a.beat];
    const rows =
      (a.replay ? a.replay.map((n) => a.dialog[n]) : a.dialog)?.map(
        ([heading, text]) => ({ heading, text }),
      ) || dialogueOf(a.chapter, a.beat);
    if (a.id === "vault")
      rows.splice(rows.length - 2, 0, { heading: "Атлант", text: vault.offer });
    panel.innerHTML =
      '<button id="albumDismiss" aria-label="Закрыть реплики">×</button><h3>Реплики эпизода</h3>';
    const intro = document.createElement("p");
    intro.textContent = a.body + " " + echoes[a.id].reason;
    panel.append(intro);
    const e = echoes[a.id];
    for (const l of [
      ...rows,
      { heading: e.name + " · к иллюстрации", text: e.speech },
    ]) {
      const p = document.createElement("p"),
        speaker = document.createElement("b");
      speaker.textContent = l.heading || lineName(l);
      p.append(
        speaker,
        l.quote ? "«" + l.text.replace(/,$/, "…") + "»" : l.text,
      );
      panel.append(p);
    }
    const src = document.createElement("small");
    src.textContent =
      "Основа эпизода — " +
      (a.source || insertScenes[b.kind]?.source || chapters[a.chapter].source) +
      ". Реплики без кавычек написаны для игры.";
    panel.append(src);
    panel.scrollTop = 0;
    $("albumDismiss").onclick = lines;
  }
  function view(a, clean = false) {
    if (!unlocked(a)) return;
    focus = a;
    const arr = list().filter(unlocked),
      n = arr.indexOf(a);
    $("overlay").innerHTML =
      `<div id="albumViewer" class="${clean ? "artOnly" : ""}">
   <div class="albumControls"><button id="albumReturn">‹　Альбом</button>
   <button id="albumRead" aria-expanded="false">Событие и реплики</button>
   <button id="albumClear">${clean ? "Вернуть текст" : "Без текста"}</button></div>
   <div class="albumLegend"><div class="cap">${chapterTag(a)}</div><h2>${a.title}</h2><p>${a.body}</p></div>
   <div class="albumBrowse"><button id="artPrev" aria-label="Предыдущее событие" ${n ? "" : "disabled"}>←</button><span>${n + 1} / ${arr.length}</span><button id="artNext" aria-label="Следующее событие" ${n + 1 === arr.length ? "disabled" : ""}>→</button></div>
   <aside id="albumLines" hidden></aside></div>`;
    const image = art(a, true);
    $("albumViewer").prepend(image);
    if (a.inset) {
      const play = document.createElement("button");
      play.textContent = "▶　Смотреть сцену";
      play.id = "replayDrama";
      play.onclick = () =>
        playScene.replay(a, () => {
          setState("album");
          view(a, clean);
        });
      $("albumRead").after(play);
    }
    $("albumReturn").onclick = close;
    $("albumClear").onclick = image.onclick = () => {
      $("albumLines").hidden = true;
      $("albumRead").setAttribute("aria-expanded", "false");
      const on = $("albumViewer").classList.toggle("artOnly");
      $("albumClear").textContent = on ? "Вернуть текст" : "Без текста";
    };
    $("albumRead").onclick = lines;
    $("artPrev").onclick = () => move(-1);
    $("artNext").onclick = () => move(1);
  }
  function key(e) {
    if (state === "roads" && $("roads").querySelector(".sidePlate")) {
      const plate = $("roads").querySelector(".sidePlate");
      if (
        e.code === "KeyH" ||
        (plate.classList.contains("artOnly") &&
          ["Enter", "KeyE", "Escape", "Space"].includes(e.code))
      ) {
        e.preventDefault();
        if (!e.repeat) plate.click();
        return true;
      }
    }
    if (state === "film" && scene?.plate) {
      if (
        $("plateNote") &&
        ["Escape", "Enter", "Space", "KeyE"].includes(e.code)
      ) {
        e.preventDefault();
        if (!e.repeat) explain();
        return true;
      }
      if (e.code === "KeyH") {
        e.preventDefault();
        if (!e.repeat) toggle();
        return true;
      }
      if (
        $("film").classList.contains("artOnly") &&
        ["Escape", "Space", "Enter", "KeyE"].includes(e.code)
      ) {
        e.preventDefault();
        if (!e.repeat) toggle();
        return true;
      }
      if (e.repeat && ["Space", "Enter", "KeyE", "ArrowRight"].includes(e.code))
        return true;
    }
    if (state !== "album") return false;
    if (e.code === "Escape") {
      e.preventDefault();
      if (!e.repeat) {
        if (focus && !$("albumLines").hidden) lines();
        else if (focus && $("albumViewer").classList.contains("artOnly"))
          $("albumClear").click();
        else close();
      }
    } else if (
      e.target.tagName !== "SELECT" &&
      ["ArrowLeft", "ArrowRight"].includes(e.code)
    ) {
      e.preventDefault();
      move(e.code === "ArrowLeft" ? -1 : 1);
    } else if (focus && e.code === "KeyH" && !e.repeat) $("albumClear").click();
    return true;
  }
  return {
    unlockDrama(a) {
      if (!unlocked(a)) {
        known.add(a.id);
        persist();
      }
      return stored;
    },
    count,
    asset,
    groupName,
    art,
    isOpen: unlocked,
    labour: (i) => all.find((a) => a.chapter === 10 && a.beat === i),
    collected: () => all.filter(unlocked),
    redraw: () => grid(),
    open,
    explain,
    prepare,
    award,
    hide,
    display,
    toggle,
    key,
    sideScene,
    moly: () => showPlate(all.find((a) => a.id === "circe0")),
  };
})();
