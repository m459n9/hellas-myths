"use strict";
// One catalogue for the in-game library, family portraits and standalone reader.
// Names are independent of filenames and of the role ids on the stage.
const pantheon = (() => {
  const more = {
    iris: [
      "Ирида",
      "Вестница богов",
      16,
      "Гесиод, Теогония 265–269, 780–786 · Илиада XXIV",
      "Ирида спускается к реке Стикс за водой для клятвы богов. В конце «Илиады» она приходит к Приаму с вестью от Зевса. Старый царь может отправиться к Ахиллу и выкупить тело сына.",
    ],
    nike: [
      "Ника",
      "Крылатая Победа",
      4,
      "Гесиод, Теогония 383–403",
      "Её мать Стикс первой пришла с детьми на помощь Зевсу, когда он позвал союзников. Так Победа, Рвение, Мощь и Сила получили место рядом с царём богов.",
    ],
    eileithyia: [
      "Илифия",
      "Помощница рожениц",
      5,
      "Гомеровский гимн III, 89–119",
      "На Делосе Лето девять дней не может родить Аполлона. Гера удерживает Илифию на Олимпе. Богини тайно отправляют за ней Ириду с обещанием золотого ожерелья. Едва Илифия ступает на остров, ребёнок появляется на свет.",
    ],
    pan: [
      "Пан",
      "Бог горных троп и стад",
      7,
      "Гомеровский гимн XIX, 27–47",
      "У сына Гермеса козьи ноги, борода и рожки. Кормилица в испуге убегает. Отец заворачивает младенца в заячью шкуру и несёт на Олимп. Боги радуются ему, особенно Дионис.",
    ],
    asclepius: [
      "Асклепий",
      "Бог врачевания",
      9,
      "Псевдо-Аполлодор III.10.3–4",
      "Аполлон спас сына из погребального костра Корониды. Кентавр Хирон научил мальчика лечить. Когда Асклепий научился и воскрешать мёртвых, Зевс поразил его молнией, испугавшись, что люди перестанут умирать.",
    ],
    phobos: [
      "Фобос",
      "Страх на поле боя",
      16,
      "Гесиод, Теогония 933–937 · Илиада XV, 119–121",
      "Сын Ареса и Афродиты. Когда Арес узнаёт о гибели своего сына Аскалафа, он велит Фобосу и Деймосу запрячь коней. Афина останавливает бога, готового нарушить запрет Зевса.",
    ],
    deimos: [
      "Деймос",
      "Ужас, обращающий войско в бегство",
      16,
      "Гесиод, Теогония 933–937 · Илиада XI, 32–37",
      "Брат Фобоса. В описании щита Агамемнона Ужас и Страх окружают голову Горгоны. Воин несёт в бой образ того, что хочет внушить противнику.",
    ],
    muses: [
      "Музы",
      "Девять дочерей Мнемосины и Зевса",
      1,
      "Гесиод, Теогония 22–34, 53–103",
      "На Геликоне они вручают пастуху Гесиоду лавровую ветвь и дар песни. Их имена — Клио, Эвтерпа, Талия, Мельпомена, Терпсихора, Эрато, Полигимния, Урания и Каллиопа.",
    ],
    charites: [
      "Хариты",
      "Богини прелести и радости",
      7,
      "Гесиод, Теогония 907–911 · Труды и дни 72–76",
      "Аглая, Евфросина и Талия — дочери Зевса и океаниды Эвриномы. Когда боги готовят Пандору, Хариты вместе с Убеждением надевают на неё золотые ожерелья.",
    ],
    horae: [
      "Оры",
      "Хранительницы порядка",
      5,
      "Гесиод, Теогония 901–903 · Илиада V, 749–751",
      "У Гесиода дочери Зевса и Фемиды носят имена Благозаконие, Правда и Мир. В «Илиаде» они сторожат врата Олимпа и отодвигают густое облако перед колесницей Геры.",
    ],
    boreas: [
      "Борей",
      "Северный ветер",
      12,
      "Гесиод, Теогония 378–382 · Псевдо-Аполлодор I.9.21, III.15.2",
      "У Борея и афинской царевны Орифии родились крылатые сыновья Зет и Калаид. На пути аргонавтов они отогнали гарпий от стола слепого Финея.",
    ],
    zephyrus: [
      "Зефир",
      "Западный ветер",
      16,
      "Илиада XXIII, 192–230",
      "У костра Патрокла не разгораются дрова. Ирида передаёт просьбу Ахилла двум ветрам. Зефир и Борей мчатся через море, и до самого утра пламя поднимается над телом друга.",
    ],
    notus: [
      "Нот",
      "Южный ветер",
      19,
      "Гесиод, Теогония 378–382 · Одиссея V, 291–312",
      "Когда Одиссей покидает остров Калипсо, Посейдон поднимает бурю. Нот сталкивается с Бореем, Эвром и Зефиром. Плот теряет управление, волна сбивает с него Одиссея.",
    ],
    winds: [
      "Эол",
      "Хранитель ветров",
      19,
      "Одиссея X, 1–79",
      "Сын Гиппота запирает бурные ветры в кожаном мехе и оставляет Одиссею попутный Зефир. Уже у Итаки спутники принимают мех за тайник с сокровищами. Вырвавшиеся ветры уносят корабли обратно.",
    ],
  };
  const groups = [
    [
      "Боги Олимпа и их родня",
      "zeus hera poseidon hades demeter persephone athena apollo artemis aphrodite hermes hestia dionysus hephaestus ares hebe eileithyia leto dione maia metis",
    ],
    [
      "Первые поколения",
      "chaos gaia tartarus eros nyx erebus aether hemera uranus pontus cyclopes hundred",
    ],
    [
      "Титаны и их дети",
      "cronus rhea oceanus tethys coeus phoebe crius hyperion theia themis mnemosyne iapetus atlas prometheus epimetheus clymene perses asteria",
    ],
    ["Небо и ветры", "helios selene eos iris winds boreas zephyrus notus"],
    [
      "Море, реки и нимфы",
      "nereus doris amphitrite triton thetis phorcys ceto asopus aegina perseis idyia cyrene",
    ],
    [
      "Судьба и подземный мир",
      "hectate styx hypnos thanatos moirae erinyes nemesis eris phobos deimos",
    ],
    [
      "Дары и свиты",
      "nike muses calliope horae charites hesperides pan asclepius harmonia",
    ],
    ["Между двумя мирами", "circe pasiphae ariadne semele heracles"],
    ["Герои и героини судеб", "hyacinth daphne lycurgus agave pentheus cecrops erichthonius pandion erechtheus hypsipyle absyrtus glauce eriphyle amphiaraus alcmaeon callirrhoe memnon philoctetes idomeneus menelaus cassandra medea"],
  ];
  const answers = {
    zeus: [
      "Он даёт Персею божественное происхождение, а Приаму посылает проводника. У людей Зевс прячет огонь и наказывает Прометея за кражу.",
      "Илиада XXIV · Труды и дни 42–59",
    ],
    hera: [
      "Гера преследует сына своей соперницы Алкмены, защищает Ясона и враждует с Троей после решения Париса в пользу Афродиты.",
      "Аргонавтика III, 61–75 · Илиада XXIV, 25–30",
    ],
    poseidon: [
      "Минос пожалел обещанного богу быка. Одиссей ослепил Полифема и назвал ему своё имя. Киклоп смог призвать отца отомстить именно Одиссею.",
      "Псевдо-Аполлодор III.1.3 · Одиссея IX",
    ],
    hades: [
      "Орфей искал Эвридику, Геракл пришёл за Кербером. Одиссей же вызвал тени у границы мира, чтобы услышать Тиресия.",
      "Псевдо-Аполлодор I.3.2, II.5.12 · Одиссея XI",
    ],
    demeter: [
      "Если из-за голода погибнут люди, некому будет совершать жертвоприношения. Зевс вынужден вмешаться.",
      "Гомеровский гимн II, 305–333",
    ],
    persephone: [
      "На лугу она тянется к нарциссу. Земля разверзается, и появляется Аид. Гранат она попробует уже перед возвращением.",
      "Гомеровский гимн II, 1–32, 360–374",
    ],
    athena: [
      "Персей смотрит на отражение Медузы, а Афина направляет его руку. На Итаке она помогает Одиссею скрыть лицо и узнать, кто ему верен.",
      "Псевдо-Аполлодор II.4.2 · Одиссея XIII",
    ],
    apollo: [
      "Акрисий отправил дочь и внука в море, но позже пришёл на игры, где летел диск Персея. Эдип покинул приёмных родителей и по дороге встретил родного отца.",
      "Псевдо-Аполлодор II.4.4 · Софокл, Царь Эдип",
    ],
    artemis: [
      "Ифигению, дочь Агамемнона. В прологе трагедии Еврипида девушка сама рассказывает, как оказалась жрицей в Тавриде.",
      "Еврипид, Ифигения в Тавриде, 1–41",
    ],
    aphrodite: [
      "У Гесиода она рождается из пены после оскопления Урана. В «Илиаде» её мать — Диона, а Зевс обращается к ней как к дочери.",
      "Теогония 188–206 · Илиада V, 370–430",
    ],
    hermes: [
      "К Аиду за Персефоной и на остров Калипсо с приказом отпустить Одиссея. В обоих случаях он открывает дорогу домой.",
      "Гомеровский гимн II, 334–387 · Одиссея V",
    ],
    hestia: [
      "Она родилась первой, первой была проглочена и последней вышла из чрева Крона. Поэтому гимн называет её и первой, и последней.",
      "Гомеровские гимны V, 21–32 и XXIX, 1–6",
    ],
    dionysus: [
      "Мать Диониса Семела — дочь фиванского царя Кадма. Ариадна становится супругой Диониса, а Зевс дарует ей бессмертие.",
      "Теогония 940–942, 947–949",
    ],
    hephaestus: [
      "Оба города умещаются рядом. В одном играют свадьбы и судят спор, другой осаждён. Есть ещё жатва, виноградник, танец. Ахилл понесёт на войну целый мир.",
      "Илиада XVIII, 478–608",
    ],
    ares: [
      "Арес сам бросается в схватку. Афина отклоняет его копьё и направляет удар Диомеда. Так в одной сцене встречаются напор и расчёт.",
      "Илиада V, 846–863",
    ],
  };
  const notes = {
    hebe: "Геба — дочь Геры. Когда-то Гера преследовала Геракла, а теперь через этот брак герой входит в её семью. В «Илиаде» Геба разливает богам нектар, пока они смотрят на Трою.",
    dione:
      "У Гомера раненая богиня садится к матери на колени. У Гесиода Афродита рождается из морской пены. Одно имя ведёт к двум разным родословным.",
    gaia: "Оба раза Гея вступается за детей, которых страшится их отец. Крон, некогда освободивший братьев и сестёр, сам начинает глотать своих детей.",
    nyx: "В «Илиаде» Гипнос вспоминает, как однажды укрылся у матери от гнева Зевса. Даже Зевс остановился, боясь обидеть Ночь.",
    erebus:
      "Эреб и Ночь появляются из Хаоса. Именно у этой пары рождаются две противоположности родительской тьме — сияющий Эфир и светлый День.",
    aether:
      "Эфир и его сестра Гемера рождаются от Ночи и Эреба. Лишь у следующей семьи, титанов Гипериона и Тейи, появятся Солнце, Луна и Заря.",
    uranus:
      "Крон бросил серп. Кровь Урана приняла Гея. Отсюда Гесиод ведёт род Эриний, которые следят, чтобы пролитая в семье кровь не осталась без ответа.",
    pontus:
      "В «Теогонии» солёное море рождается у Геи ещё до прихода олимпийцев. Посейдону достанется власть над миром, где давно живут потомки Понта.",
    cyclopes:
      "У трёх братьев-кузнецов есть имена — Бронт, Стероп и Арг. Дары этих союзников станут главными знаками власти Зевса.",
    hundred:
      "У каждого из трёх братьев по сто рук и пятьдесят голов. Котт, Бриарей и Гиес сами прошли через заточение, прежде чем стать стражами побеждённых.",
    rhea: "Её первые пятеро детей — Гестия, Деметра, Гера, Аид и Посейдон. Крон глотал их при рождении. Подмена шестого ребёнка спасла всю семью.",
    oceanus:
      "В длинном перечне его детей у Гесиода соседствуют знакомые нам реки Нил и Истр и подземная Стикс. Истром греки называли Дунай.",
    coeus:
      "Как связаны Геката и Артемида? Их матери Астерия и Лето — родные сёстры, поэтому богини приходятся друг другу двоюродными сёстрами.",
    phoebe:
      "В этой цепочке дар передаётся мирно. Сначала пророчествует Гея, потом Фемида, за ней Феба и наконец её внук Феб.",
    hyperion:
      "Сам Гиперион принадлежит к поколению титанов, как его брат Крон. Сыновья братьев встретятся в «Одиссее». Гелиос попросит Зевса покарать спутников Одиссея.",
    theia:
      "Тейя приходится бабушкой волшебнице Кирке. Именно на острове дочери Гелиоса Одиссей узнает, как обойти сирен и почему опасно трогать солнечных коров.",
    themis:
      "Оры, дочери Фемиды и Зевса, носят имена Эвномия, Дике и Эйрена. За этими именами стоят благой порядок, справедливость и мир.",
    mnemosyne:
      "В начале «Теогонии» Музы, дочери Памяти, дарят певцу способность смягчить горе. Слушая о героях и богах, человек на время забывает о собственной беде.",
    iapetus:
      "У Гесиода судьба каждого связана с волей Зевса. Атлант держит небо, Менетия сразила молния, Прометей прикован к скале, а Эпиметей принимает Пандору.",
    atlas:
      "Атлант хотел сам отнести плоды Эврисфею. Геракл попросил подержать небо ещё мгновение, пока поправит подкладку на голове. Когда титан вернулся на место, герой забрал яблоки и ушёл.",
    epimetheus:
      "Девкалион — сын Прометея. Дети братьев, которые по-разному отнеслись к дару Зевса, теперь вместе спасаются от потопа.",
    clymene:
      "Расходятся имена матери, но родство с Океаном сохраняется. И Климена, и Азия названы у Гесиода в перечне океанид.",
    asteria:
      "У Аполлодора Астерия, спасаясь от Зевса, принимает облик перепёлки и бросается в море. С ней связывают остров Делос, на котором найдёт приют её сестра Лето.",
    nereus:
      "Когда Геракл искал путь к яблокам Гесперид, он схватил спящего Нерея. Морской старец менял облик, но герой не разжал рук, пока не узнал дорогу.",
    doris:
      "По матери нереиды приходятся внучками Океану, а по отцу Нерею — внучками Понту. Так Гесиод сводит две древние морские семьи.",
    amphitrite:
      "В перечне нереид у Гесиода Амфитрита вместе с двумя сёстрами успокаивает волны и порывы ветров.",
    triton:
      "Зевс испугался за Афину и показал эгиду. Паллада на миг отвлеклась и пропустила удар. Скорбя о подруге, Афина создала её деревянное изображение — Палладий.",
    phorcys:
      "Медузу Персей найдёт с помощью её сестёр по отцу. Он перехватит у грай их общий глаз и зуб и потребует указать путь к нимфам.",
    aegina:
      "У сына Эгины Эака родился Пелей. На свадьбе Пелея и Фетиды начался спор богинь за первенство в красоте. Их сын Ахилл будет воевать под Троей.",
    idyia:
      "Океанида Персеида родила от Гелиоса Ээта. Ээт женился на другой дочери Океана, Идии. Поэтому к одному предку от Медеи ведут сразу две дороги.",
    styx: "Бог, поклявшийся этой водой ложно, целый год лежит без дыхания и голоса. Ещё девять лет ему закрыт путь на советы и пиры бессмертных.",
    thanatos:
      "В «Илиаде» Танатос и его брат Гипнос бережно уносят тело Сарпедона с поля боя в Ликию, чтобы его могли похоронить родные.",
    moirae:
      "Клото, Лахесис и Атропос при рождении определяют долю человека. Гесиод говорит о том, что они уделяют смертным и добро, и зло.",
    erinyes:
      "Афина предлагает им почётное место в Афинах. После суда богини, готовые погубить землю, обещают ей плодородие.",
    calliope:
      "У Гесиода Каллиопа сопровождает царей. Тому, кого любят Музы, удаётся одним спокойным словом разрешить спор на площади.",
    circe:
      "Гермес даёт Одиссею траву моли с чёрным корнем и белым цветком. С её помощью герой сохраняет человеческий облик и добивается освобождения товарищей.",
    pasiphae:
      "Через мать у Ариадны и Минотавра одна семья. Когда Ариадна вручает Тесею нить, она помогает ему выйти живым после схватки с её братом.",
    chaos:
      "Здесь у бездны условный человеческий облик. В начале поэмы Гесиод ещё не говорит ни о царе богов, ни о мастере, который создал мир.",
    tartarus:
      "Это и место заключения титанов, и одно из первых начал. У Гесиода о глубине Тартара можно судить по наковальне, падающей с земли девять дней.",
    cronus:
      "Зевс свергает отца. Убийства Крона в этой истории нет. В другой традиции, у Пиндара, Крон царствует на Островах блаженных.",
    heracles:
      "Смертная история завершается на горе Эте. В рассказе Аполлодора после костра герой принят на Олимп, примиряется с Герой и женится на Гебе.",
    ariadne:
      "В «Теогонии» Зевс делает жену Диониса бессмертной. У Гомера Ариадна погибает на острове Дия.",
    semele:
      "По Аполлодору, Дионис вывел мать из Аида, дал ей имя Фиона и вместе с ней взошёл на небо.",
    winds:
      "В родословной есть другой Эол, сын Эллина. В этой сцене нужен сын Гиппота.",
    ceto: "Не путайте с морским чудовищем Кетом, которому отдали Андромеду.",
    thetis:
      "Фетида, мать Ахилла, принадлежит к нереидам. Тефия, супруга Океана, относится к более старшему поколению титанов.",
    tethys:
      "Тефия и Фетида — разные фигуры. Дорида, дочь Тефии, приходится Фетиде матерью.",
    hemera:
      "Встречаясь у порога своего дома, День и Ночь по очереди выходят в мир. Так Гесиод рисует смену суток.",
    helios:
      "В гимне к Деметре он видит случившееся с Персефоной. Именно к нему обращаются с факелами Деметра и Геката. У Гесиода Гелиос и Аполлон — разные боги.",
    hectate:
      "Геката слышала крик, но не видела похитителя. Поэтому богиням нужен ещё один свидетель.",
    metis:
      "Зевс глотает Метиду, узнав, что после Афины она может родить будущего царя богов. Это повторяет страх его отца Крона.",
    asclepius:
      "В отличие от Орфея, он добился возвращения мёртвых и поплатился за это жизнью.",
    hypnos:
      "Для Геры он соглашается усыпить самого Зевса. Раньше от гнева громовержца его спасла мать Ночь.",
    pan: "В гимне имя Пана обыгрывается через греческое слово «все». Ребёнок обрадовал всех богов.",
    phobos:
      "Фобос и Деймос сопровождают отца Ареса. Их сестра Гармония станет женой Кадма.",
    deimos:
      "Его имя часто произносят рядом с именем Фобоса. Агамемнон — старший брат Менелая, предводитель похода на Трою.",
  };
  const moreRefs = {
    hebe: "Илиада IV, 1–4",
    dione: "Теогония 188–206",
    gaia: "Теогония 154–182, 453–506",
    nyx: "Илиада XIV, 249–261",
    aether: "Теогония 123–125, 371–374",
    uranus: "Теогония 182–187 · Эсхил, Эвмениды",
    pontus: "Илиада XV, 187–193",
    cyclopes: "Одиссея IX",
    rhea: "Теогония 453–466 · Аполлодор I.1.6–7",
    coeus: "Теогония 918–920",
    hyperion: "Одиссея XII, 374–388",
    theia: "Одиссея X, XII",
    mnemosyne: "Теогония 94–103 · золотая табличка из Гиппония",
    iapetus: "Теогония 512–534, 570–589",
    clymene: "Теогония 346–360",
    asteria: "Аполлодор I.4.1",
    nereus: "Аполлодор II.5.11",
    doris: "Теогония 233–240, 337–370",
    amphitrite: "Теогония 252–254",
    phorcys: "Аполлодор II.4.2",
    aegina: "Аполлодор III.12.6, Эпитома III.2",
    idyia: "Теогония 346–360",
    thanatos: "Илиада XVI, 667–683",
    calliope: "Теогония 80–93",
    pasiphae: "Аполлодор, Эпитома I.8–9",
    harmonia: "Аполлодор III.6.2",
    cronus: "Пиндар, Олимпийские песни II, 68–77",
    ariadne: "Теогония 947–949 · Одиссея XI, 321–325",
    semele: "Псевдо-Аполлодор III.5.3",
    hemera: "Теогония 744–757",
    tartarus: "Теогония 720–725",
    hypnos: "Илиада XIV, 231–291",
    metis: "Теогония 886–900",
    helios: "Гомеровский гимн II, 51–87",
  };
  const related = {
    hypsipyle:"medea", callirrhoe:"alcmaeon", cassandra:"apollo", eriphyle:"harmonia",
    ares: "phobos deimos aphrodite athena",
    tartarus: "gaia cronus",
    cyrene: "ares heracles",
    nike: "styx zeus",
    eileithyia: "leto iris apollo",
    iris: "hera eileithyia",
    pan: "hermes dionysus",
    asclepius: "apollo thanatos",
    phobos: "ares deimos harmonia",
    deimos: "ares phobos",
    muses: "mnemosyne calliope",
    charites: "aphrodite horae",
    horae: "themis zeus",
    boreas: "eos zephyrus",
    notus: "eos poseidon",
    zephyrus: "boreas winds",
    winds: "zephyrus poseidon",
    chaos: "nyx erebus",
    hectate: "demeter helios",
    epimetheus: "prometheus",
    heracles: "hebe hera",
    semele: "dionysus",
    ariadne: "dionysus",
    persephone: "demeter hades",
    dionysus: "semele ariadne",
    hera: "zeus hephaestus",
    athena: "metis zeus",
    zeus: "cronus rhea",
    apollo: "artemis leto",
    hermes: "maia zeus",
    artemis: "apollo leto",
    demeter: "persephone hectate",
  };
  const by = {},
    cards = [],
    all = new Set(groups.flatMap(([, line]) => line.split(" ")));
  const aliases = {
    winds: "Эол сын Гиппота мешок мех",
    nyx: "Нюкта Никта",
    zeus: "Зевес Юпитер",
    hera: "Юнона",
    athena: "Паллада Минерва",
    artemis: "Диана",
    aphrodite: "Венера Киприда",
    hermes: "Меркурий",
    hectate: "Hecate Hekate",
    demeter: "Церера",
    poseidon: "Нептун",
    hades: "Плутон",
    ares: "Марс",
    hephaestus: "Вулкан",
    apollo: "Феб",
    dionysus: "Вакх Бахус",
    hestia: "Веста",
    cronus: "Кронос Сатурн",
    persephone: "Прозерпина Кора",
    iris: "Ирис",
    asclepius: "Эскулап",
  };
  function short(id) {
    return (more[id] || genealogy.people[id])[0].split(" (")[0];
  }
  groups.forEach(([group, line], type) => {
    for (const id of line.split(" ")) {
      const [name, role, chapter, source, story] =
          more[id] || genealogy.people[id],
        detail = olympianStories.find((row) => row[0] === id);
      const other = [
        ...new Set([
          ...(related[id] || "").split(" "),
          ...(genealogy.links[id] || []).map(([, k]) => k),
        ]),
      ].filter((k) => all.has(k) && k !== id);
      const entry = {
        id,
        name,
        short: short(id),
        group,
        type,
        role: detail?.[2] || role,
        chapter: detail?.[5] ?? chapter - 1,
        source: [source, answers[id]?.[1] || moreRefs[id]]
          .filter(Boolean)
          .join(" · "),
        story: detail?.[3] || story,
        question: detail?.[4],
        answer: answers[id]?.[0],
        note: notes[id],
        other,
        portrait: group === "Герои и героини судеб" ? "tale-" + (id==="medea" ? "witch" : id) : "god-" + id,
        index: cards.length,
        alias: aliases[id] || "",
      };
      cards.push(entry);
      by[id] = entry;
    }
  });
  return { by, cards, groups, short };
})();

// Search stays local to the book. Opening a biography or following a family
// connection must not enter its chapter or move a campaign checkpoint.
function godIndex(list, page, selection) {
  const { cards, by, groups } = pantheon;
  const original = cards[selection] || cards[0];
  const trail = [];
  let current = original,
    matches = cards;
  const norm = (s) => s.toLowerCase().replaceAll("ё", "е").trim();
  const imageOf = (card) =>
    `<img alt="" src="${file(card.portrait + ".webp")}">`;
  list.classList.add("godIndex");
  page.classList.add("godPage");
  list.innerHTML = `<div class="findGod"><input type="search" id="godSearch" aria-label="Найти божество" placeholder="Имя, прозвище или знак"><select id="godGroup" aria-label="Раздел справочника"><option value="">Все разделы</option>${groups.map(([label], i) => `<option value="${i}">${label}</option>`).join("")}</select><small id="godCount" role="status"></small></div><div id="godList"></div>`;
  const input = $("godSearch"),
    group = $("godGroup"),
    box = $("godList");
  function show(card, scroll = true) {
    current = card;
    box.querySelectorAll("button").forEach((b) => {
      const active = b.dataset.godId === card?.id;
      b.classList.toggle("active", active);
      if (active) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    });
    if (scroll) {
      const b = box.querySelector(".active");
      box.scrollTop = b
        ? Math.max(0, b.offsetTop - (box.clientHeight - b.offsetHeight) / 2)
        : 0;
    }
    page.scrollTop = 0;
    if (!card) {
      page.innerHTML =
        '<div class="godNone"><h2>Никого не нашли</h2><p>Попробуйте другое имя, например «Кора», или знак, например «лук».</p><button id="resetGod">Все разделы</button></div>';
      $("resetGod").onclick = () => {
        group.value = input.value = "";
        refresh();
        input.focus();
      };
      return;
    }
    const {
      name,
      id,
      role,
      story,
      chapter,
      source,
      other,
      question,
      answer,
      note,
    } = card;
    const kin = genealogy.people[id];
    const people = other.slice(0, 4);
    const endings = afterChaptersFor(card);
    const figure = kin
      ? repertoire.findIndex(([, label]) => label === card.short)
      : -1;
    const groupLabel = [
      "muses",
      "charites",
      "horae",
      "cyclopes",
      "hundred",
      "erinyes",
      "moirae",
      "hesperides",
    ].includes(id)
      ? " · Образ группы"
      : "";
    page.innerHTML = `
    <div class="godTop"><small>${card.group}${groupLabel}</small>
    ${trail.length ? '<button id="godBack">‹ ' + trail.at(-1).card.short + "</button>" : ""}</div>
    <div class="godBio"><div class="godBust">${imageOf(card)}</div>
     <div><h2>${name}</h2><strong>${role}</strong><p>${story}</p></div></div>
    ${note ? '<p class="godNote">' + note + "</p>" : ""}
    ${question ? `<details class="godRecall"><summary>${question}</summary><p>${answer}</p></details>` : ""}
    <div class="godRoutes">${people.map((k) => `<button data-link-god="${k}">${imageOf(by[k])}${by[k].short}</button>`).join("")}</div>
    <small class="godText">${source}</small>
    <div class="godActions"><button id="godChapter" class="primary">Глава ${roman(chapter)} · ${chapters[chapter].title} ›</button>
    ${endings.map((ending, i) => `<button ${i === 0 ? 'id="godAfter"' : ""} data-story-end="${ending}" title="${afterStories[ending].title}">Развязки · ${roman(ending)}</button>`).join("")}
    ${fateButton(id)}
    ${kin ? '<button id="godKin">Родословная</button>' : ""}
    ${figure >= 0 && back === "contents" ? '<button id="godPose">В 3D</button>' : ""}</div>`;
    for (const b of page.querySelectorAll("[data-story-end]"))
      b.onclick = () => afterwords.open(+b.dataset.storyEnd);
    if ($("godPose"))
      $("godPose").onclick = () => {
        portraits.open();
        portraits.move(figure);
      };
    if (kin)
      $("godKin").onclick = () => {
        library(1, 0);
        $("kinSearch").value = kin[0];
        $("kinSearch").dispatchEvent(new Event("input"));
      };
    $("godChapter").onclick = () => library(0, chapter);
    for (const b of page.querySelectorAll("[data-link-god]")) {
      b.onclick = () => {
        trail.push({
          card: current,
          term: input.value,
          group: group.value,
          top: box.scrollTop,
        });
        group.value = input.value = "";
        refresh(by[b.dataset.linkGod]);
      };
    }
    if ($("godBack"))
      $("godBack").onclick = () => {
        const last = trail.pop();
        group.value = last.group;
        input.value = last.term;
        refresh(last.card);
        box.scrollTop = last.top;
      };
  }
  function refresh(target) {
    const q = norm(input.value);
    const select = cards.filter(
      (a) => group.value === "" || a.type === +group.value,
    );
    const rank = (a) =>
      norm(a.name) === q || norm(a.short) === q
        ? 0
        : norm(a.name).startsWith(q)
          ? 1
          : norm(a.name + " " + a.alias).includes(q)
            ? 2
            : 3;
    matches = q
      ? select
          .filter(
            (a) =>
              rank(a) < 3 ||
              norm([a.role, a.story, a.note, a.answer].join(" ")).includes(q),
          )
          .sort((a, b) => rank(a) - rank(b))
      : select;
    $("godCount").textContent =
      "Показано " + matches.length + " из " + cards.length;
    box.innerHTML = matches
      .map(
        (a) =>
          `<button data-god-id="${a.id}">${imageOf(a)}<div>${a.name}<small>${a.role}</small></div></button>`,
      )
      .join("");
    show(target || matches[0]);
  }
  box.onclick = (e) => {
    const b = e.target.closest("[data-god-id]");
    if (b) {
      trail.length = 0;
      show(by[b.dataset.godId], false);
    }
  };
  input.oninput = group.onchange = () => {
    trail.length = 0;
    refresh();
  };
  input.onkeydown = group.onkeydown = (e) => {
    e.stopPropagation();
    if (e.code === "Escape") {
      e.preventDefault();
      if (input.value || group.value !== "") {
        input.value = group.value = "";
        trail.length = 0;
        refresh();
      } else closeBook();
    }
    if (e.target === input && ["Enter", "ArrowDown"].includes(e.code)) {
      e.preventDefault();
      box.querySelector("button")?.focus();
    }
  };
  refresh(original);
}
