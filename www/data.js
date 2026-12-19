/* 每日对话语料库：全部为短句，适合朗读跟读。
   结构：{ id, category, title, scene, lines: [{ en, zh }] }
   category 为分类 id，对应 window.CATEGORIES。 */
window.CATEGORIES = [
  { id: 'all',      name: '全部随机' },
  { id: 'daily',    name: '日常寒暄' },
  { id: 'home',     name: '居家生活' },
  { id: 'food',     name: '餐饮美食' },
  { id: 'work',     name: '工作职场' },
  { id: 'study',    name: '学习校园' },
  { id: 'travel',   name: '出行旅游' },
  { id: 'shopping', name: '购物消费' },
  { id: 'health',   name: '健康运动' },
  { id: 'social',   name: '社交聚会' },
  { id: 'emotion',  name: '情绪感受' },
  { id: 'weather',  name: '天气时间' },
  { id: 'tech',     name: '科技网络' }
];

window.DIALOGUES = [
  /* ---------- 日常寒暄 ---------- */
  { id:"greet-food", category:"daily", title:"打招呼 & 聊吃饭", scene:"日常寒暄", lines:[
    {en:"Hello.",zh:"你好。"},{en:"What did you eat today?",zh:"今天吃的什么"},{en:"I ate noodles.",zh:"吃的是面条"},{en:"Was it good?",zh:"好吃吗"},{en:"Yes, it was very good.",zh:"好吃，特别好吃"}]},
  { id:"weather", category:"daily", title:"聊天气", scene:"日常寒暄", lines:[
    {en:"It's a nice day today.",zh:"今天天气真好"},{en:"Is it going to rain?",zh:"会下雨吗"},{en:"I don't think so.",zh:"我觉得不会"},{en:"Take an umbrella anyway.",zh:"还是带把伞吧"},{en:"Good idea, thanks.",zh:"好主意，谢谢"}]},
  { id:"thanks", category:"daily", title:"道谢与道歉", scene:"日常寒暄", lines:[
    {en:"Thank you for your help.",zh:"谢谢你的帮忙"},{en:"You're welcome.",zh:"不客气"},{en:"I'm sorry I'm late.",zh:"抱歉我迟到了"},{en:"It's OK, don't worry.",zh:"没事，别在意"},{en:"Let's start.",zh:"咱们开始吧"}]},
  { id:"time", category:"daily", title:"问时间", scene:"日常", lines:[
    {en:"What time is it now?",zh:"现在几点了"},{en:"It's a quarter past nine.",zh:"九点一刻"},{en:"We still have time.",zh:"还有时间"},{en:"When does the meeting start?",zh:"会议几点开始"},{en:"At ten o'clock.",zh:"十点"}]},
  { id:"introduce", category:"daily", title:"自我介绍", scene:"日常寒暄", lines:[
    {en:"Hi, I'm Lily.",zh:"你好，我是莉莉"},{en:"Nice to meet you.",zh:"很高兴认识你"},{en:"Where are you from?",zh:"你从哪儿来"},{en:"I'm from China.",zh:"我来自中国"},{en:"Me too.",zh:"我也是"}]},
  { id:"smalltalk", category:"daily", title:"聊近况", scene:"日常寒暄", lines:[
    {en:"How are you doing?",zh:"你最近怎么样"},{en:"I'm fine, thanks.",zh:"我挺好的，谢谢"},{en:"Been busy at work.",zh:"工作一直挺忙"},{en:"Hope things get easier.",zh:"希望能轻松点"},{en:"Thanks, I hope so.",zh:"谢谢，但愿如此"}]},
  { id:"farewell", category:"daily", title:"道别", scene:"日常寒暄", lines:[
    {en:"I have to go now.",zh:"我得走了"},{en:"Already?",zh:"这么快？"},{en:"Yes, I'll see you tomorrow.",zh:"是的，明天见"},{en:"Take care.",zh:"保重"},{en:"You too. Bye.",zh:"你也是，再见"}]},

  /* ---------- 居家生活 ---------- */
  { id:"morning", category:"home", title:"早晨起床", scene:"居家", lines:[
    {en:"Good morning.",zh:"早上好。"},{en:"Did you sleep well?",zh:"睡得好吗"},{en:"Yes, I slept very well.",zh:"睡得挺好的"},{en:"Let's have breakfast.",zh:"咱们吃早饭吧"},{en:"I want some milk.",zh:"我想喝点牛奶"}]},
  { id:"housework", category:"home", title:"做家务", scene:"居家", lines:[
    {en:"The room is a bit messy.",zh:"房间有点乱"},{en:"Let's clean it up.",zh:"咱们收拾一下吧"},{en:"I'll wash the dishes.",zh:"我来洗碗"},{en:"And I'll take out the trash.",zh:"那我去倒垃圾"},{en:"Thanks for helping.",zh:"谢谢帮忙"}]},
  { id:"bedtime", category:"home", title:"睡前", scene:"居家", lines:[
    {en:"It's getting late.",zh:"不早了"},{en:"Are you sleepy?",zh:"困了吗"},{en:"A little bit.",zh:"有一点"},{en:"Turn off the light, please.",zh:"请把灯关了"},{en:"Good night, sleep well.",zh:"晚安，好梦"}]},
  { id:"cooking", category:"home", title:"在家做饭", scene:"居家", lines:[
    {en:"What's for dinner?",zh:"晚饭吃什么"},{en:"I'm making soup.",zh:"我在煲汤"},{en:"It smells good.",zh:"闻起来很香"},{en:"Can I help?",zh:"要帮忙吗"},{en:"Just set the table.",zh:"摆好桌子就行"}]},
  { id:"laundry", category:"home", title:"洗衣服", scene:"居家", lines:[
    {en:"These clothes are dirty.",zh:"这些衣服脏了"},{en:"Put them in the machine.",zh:"放进洗衣机吧"},{en:"Which setting do I use?",zh:"用哪个模式"},{en:"The quick wash is fine.",zh:"快洗就行"},{en:"Don't forget the detergent.",zh:"别忘了放洗衣液"}]},
  { id:"repair", category:"home", title:"家里小毛病", scene:"居家", lines:[
    {en:"The tap is dripping.",zh:"水龙头在滴水"},{en:"I'll fix it later.",zh:"我待会儿修"},{en:"The light is broken, too.",zh:"灯也坏了"},{en:"We should call a handyman.",zh:"我们该叫个维修工"},{en:"Good idea.",zh:"好主意"}]},

  /* ---------- 餐饮美食 ---------- */
  { id:"coffee", category:"food", title:"买咖啡", scene:"咖啡店", lines:[
    {en:"Can I have a coffee, please?",zh:"请给我来一杯咖啡"},{en:"Hot or cold?",zh:"热的还是冰的"},{en:"Hot, please.",zh:"热的，谢谢"},{en:"Anything else?",zh:"还要别的吗"},{en:"No, that's all. How much?",zh:"不用了，多少钱"}]},
  { id:"breakfast-order", category:"food", title:"点早餐", scene:"餐厅", lines:[
    {en:"What would you like to eat?",zh:"您想吃点什么"},{en:"I'd like an egg and some bread.",zh:"我要一个鸡蛋和面包"},{en:"Anything to drink?",zh:"喝点什么吗"},{en:"A glass of water, please.",zh:"一杯水，谢谢"},{en:"Coming right up.",zh:"马上就来"}]},
  { id:"restaurant", category:"food", title:"餐厅点餐", scene:"餐厅", lines:[
    {en:"A table for two, please.",zh:"两人位，谢谢"},{en:"Here's the menu.",zh:"这是菜单"},{en:"What do you recommend?",zh:"有什么推荐"},{en:"The fish is popular.",zh:"鱼很受欢迎"},{en:"I'll have that.",zh:"我要那个"}]},
  { id:"recipe", category:"food", title:"聊菜谱", scene:"居家", lines:[
    {en:"This dish is easy to make.",zh:"这道菜很容易做"},{en:"What do I need?",zh:"需要什么材料"},{en:"Just eggs and tomatoes.",zh:"只要鸡蛋和西红柿"},{en:"How long does it take?",zh:"要多久"},{en:"About ten minutes.",zh:"大概十分钟"}]},
  { id:"dessert", category:"food", title:"点甜点", scene:"餐厅", lines:[
    {en:"Would you like dessert?",zh:"想要甜点吗"},{en:"What do you have?",zh:"有什么"},{en:"We have cake and ice cream.",zh:"有蛋糕和冰淇淋"},{en:"I'll take the cake.",zh:"我要蛋糕"},{en:"Good choice.",zh:"好选择"}]},
  { id:"snack", category:"food", title:"吃零食", scene:"居家", lines:[
    {en:"Do you want a snack?",zh:"想吃零食吗"},{en:"What do you have?",zh:"有什么"},{en:"Some chips and fruit.",zh:"有薯片和水果"},{en:"I'll have an apple.",zh:"我吃个苹果"},{en:"Sure, here you go.",zh:"好，给你"}]},

  /* ---------- 工作职场 ---------- */
  { id:"meeting", category:"work", title:"工作会议", scene:"办公室", lines:[
    {en:"Shall we begin?",zh:"我们开始吧"},{en:"Let's look at the numbers first.",zh:"先看一下数据"},{en:"I have a question.",zh:"我有个问题"},{en:"Go ahead, please.",zh:"请讲"},{en:"That's all for today.",zh:"今天就到这儿"}]},
  { id:"internet", category:"work", title:"网络问题", scene:"办公室", lines:[
    {en:"The internet is very slow.",zh:"网速好慢"},{en:"Let me check the router.",zh:"我看看路由器"},{en:"Is it working now?",zh:"现在好了吗"},{en:"Yes, it's much better.",zh:"好了，快多了"},{en:"Great, thanks a lot.",zh:"太好了，多谢"}]},
  { id:"email", category:"work", title:"邮件往来", scene:"办公室", lines:[
    {en:"Did you get my email?",zh:"收到我的邮件了吗"},{en:"Yes, I read it this morning.",zh:"收到了，今早看了"},{en:"Could you reply today?",zh:"今天能回复吗"},{en:"Sure, I'll do it now.",zh:"可以，我现在就回"},{en:"Thanks a lot.",zh:"非常感谢"}]},
  { id:"deadline", category:"work", title:"赶进度", scene:"办公室", lines:[
    {en:"When is the deadline?",zh:"截止日期是什么时候"},{en:"This Friday.",zh:"这周五"},{en:"Can we finish in time?",zh:"能按时完成吗"},{en:"I think we can.",zh:"我觉得可以"},{en:"Let's work together.",zh:"我们一起努力"}]},
  { id:"ask-help", category:"work", title:"请求帮助", scene:"办公室", lines:[
    {en:"Can you help me with this?",zh:"能帮我一下吗"},{en:"Sure, what's the problem?",zh:"当然，什么问题"},{en:"I don't understand this part.",zh:"这部分我不懂"},{en:"Let me explain.",zh:"我来讲一下"},{en:"Now I get it. Thanks.",zh:"我明白了，谢谢"}]},
  { id:"office-chat", category:"work", title:"办公室闲聊", scene:"办公室", lines:[
    {en:"How was your weekend?",zh:"周末过得怎么样"},{en:"Pretty good, I went hiking.",zh:"不错，我去爬山了"},{en:"Sounds fun.",zh:"听起来挺好玩"},{en:"We should go sometime.",zh:"我们改天也去"},{en:"Definitely.",zh:"一定"}]},
  { id:"vacation", category:"work", title:"请假", scene:"办公室", lines:[
    {en:"I'd like to take a day off.",zh:"我想请一天假"},{en:"Which day?",zh:"哪天"},{en:"Next Monday, please.",zh:"下周一"},{en:"That's fine.",zh:"可以"},{en:"Thank you.",zh:"谢谢"}]},

  /* ---------- 学习校园 ---------- */
  { id:"class", category:"study", title:"课堂上", scene:"校园", lines:[
    {en:"Is this seat taken?",zh:"这个座位有人吗"},{en:"No, please sit down.",zh:"没有，请坐"},{en:"The class starts at nine.",zh:"九点上课"},{en:"Did you bring your book?",zh:"带书了吗"},{en:"Yes, I did.",zh:"带了"}]},
  { id:"homework", category:"study", title:"聊作业", scene:"校园", lines:[
    {en:"Have you finished the homework?",zh:"作业写完了吗"},{en:"Not yet, it's hard.",zh:"还没，有点难"},{en:"Me too.",zh:"我也是"},{en:"Let's study together.",zh:"我们一起学吧"},{en:"Good idea.",zh:"好主意"}]},
  { id:"exam", category:"study", title:"考试前", scene:"校园", lines:[
    {en:"The exam is next week.",zh:"下周考试"},{en:"Are you ready?",zh:"准备好了吗"},{en:"Not really.",zh:"还没"},{en:"Don't worry, you'll do well.",zh:"别担心，你会考好的"},{en:"I hope so.",zh:"但愿如此"}]},
  { id:"library", category:"study", title:"图书馆借书", scene:"校园", lines:[
    {en:"I'd like to borrow this book.",zh:"我想借这本书"},{en:"Sure, your card please.",zh:"好的，请出示借书卡"},{en:"How long can I keep it?",zh:"能借多久"},{en:"Two weeks.",zh:"两周"},{en:"Thanks.",zh:"谢谢"}]},
  { id:"teacher", category:"study", title:"请教老师", scene:"校园", lines:[
    {en:"May I ask a question?",zh:"我能问个问题吗"},{en:"Of course.",zh:"当然"},{en:"I don't understand this word.",zh:"这个单词我不懂"},{en:"It means happy.",zh:"意思是开心"},{en:"Now I understand.",zh:"我明白了"}]},
  { id:"newword", category:"study", title:"背单词", scene:"学习", lines:[
    {en:"How do you spell this word?",zh:"这个单词怎么拼"},{en:"Let me spell it for you.",zh:"我拼给你听"},{en:"Can you say it again?",zh:"能再说一遍吗"},{en:"Of course.",zh:"当然"},{en:"Thanks, I got it.",zh:"谢谢，我会了"}]},

  /* ---------- 出行旅游 ---------- */
  { id:"direction", category:"travel", title:"问路", scene:"街头", lines:[
    {en:"Excuse me, where is the station?",zh:"打扰一下，车站在哪儿"},{en:"Go straight and turn left.",zh:"直走然后左转"},{en:"Is it far from here?",zh:"离这儿远吗"},{en:"No, about five minutes.",zh:"不远，大概五分钟"},{en:"Thank you so much.",zh:"太感谢了"}]},
  { id:"taxi", category:"travel", title:"打车", scene:"出行", lines:[
    {en:"Where are you going?",zh:"您要去哪儿"},{en:"To the airport, please.",zh:"去机场，谢谢"},{en:"How long will it take?",zh:"要多久"},{en:"About thirty minutes.",zh:"大概三十分钟"},{en:"OK, no hurry.",zh:"好，不着急"}]},
  { id:"commute", category:"travel", title:"上班路上", scene:"通勤", lines:[
    {en:"I'm leaving now.",zh:"我出门了"},{en:"Is the bus crowded?",zh:"公交挤吗"},{en:"A little, but it's fine.",zh:"有点挤，不过还行"},{en:"See you at the office.",zh:"公司见"},{en:"See you later.",zh:"一会儿见"}]},
  { id:"airport", category:"travel", title:"在机场", scene:"旅行", lines:[
    {en:"May I see your ticket, please?",zh:"请出示一下机票"},{en:"Here you are.",zh:"给您"},{en:"Do you have any bags?",zh:"有行李吗"},{en:"Just one small bag.",zh:"只有一个小包"},{en:"OK, have a nice trip.",zh:"好的，旅途愉快"}]},
  { id:"hotel", category:"travel", title:"入住酒店", scene:"旅行", lines:[
    {en:"I have a reservation.",zh:"我有预订"},{en:"May I have your name?",zh:"请问您的姓名"},{en:"Here is my ID.",zh:"这是我的证件"},{en:"Your room is on the fifth floor.",zh:"您的房间在五楼"},{en:"Thank you. Where is the lift?",zh:"谢谢，电梯在哪儿"}]},
  { id:"bus", category:"travel", title:"坐公交", scene:"出行", lines:[
    {en:"Does this bus go downtown?",zh:"这趟车去市中心吗"},{en:"Yes, it does.",zh:"是的"},{en:"How many stops?",zh:"还有几站"},{en:"About six.",zh:"大概六站"},{en:"Please let me know when to get off.",zh:"到站请提醒我"}]},
  { id:"train", category:"travel", title:"坐火车", scene:"出行", lines:[
    {en:"Which platform for the train?",zh:"火车在哪个站台"},{en:"Platform three.",zh:"三号站台"},{en:"Is it on time?",zh:"准点吗"},{en:"Yes, right on time.",zh:"是的，很准"},{en:"Let's go, the gate is closing.",zh:"快走，要检票了"}]},

  /* ---------- 购物消费 ---------- */
  { id:"shopping", category:"shopping", title:"买衣服", scene:"商店", lines:[
    {en:"Can I try this on?",zh:"我可以试穿一下吗"},{en:"Sure. What size do you need?",zh:"可以，您穿什么码"},{en:"Medium, please.",zh:"中码"},{en:"It looks great on you.",zh:"你穿起来很好看"},{en:"I'll take it.",zh:"我要了"}]},
  { id:"supermarket", category:"shopping", title:"逛超市", scene:"购物", lines:[
    {en:"Where can I find the milk?",zh:"牛奶在哪儿"},{en:"It's over there, on the right.",zh:"在那边，右边"},{en:"Do we need any fruit?",zh:"要买点水果吗"},{en:"Let's get some apples.",zh:"买点苹果吧"},{en:"OK, let's go pay.",zh:"好，去结账吧"}]},
  { id:"pay", category:"shopping", title:"结账付款", scene:"商店", lines:[
    {en:"How much is it?",zh:"多少钱"},{en:"Twenty dollars.",zh:"二十美元"},{en:"Can I pay by card?",zh:"能刷卡吗"},{en:"Yes, we accept cards.",zh:"可以，我们收卡"},{en:"Here's your receipt.",zh:"这是收据"}]},
  { id:"return", category:"shopping", title:"退换货", scene:"商店", lines:[
    {en:"I'd like to return this.",zh:"我想退这个"},{en:"What's the problem?",zh:"有什么问题"},{en:"It doesn't fit.",zh:"尺寸不合适"},{en:"Do you have the receipt?",zh:"有小票吗"},{en:"Yes, here it is.",zh:"有，给你"}]},
  { id:"price", category:"shopping", title:"讲价", scene:"市场", lines:[
    {en:"Is the price negotiable?",zh:"价格能商量吗"},{en:"How much do you want?",zh:"你想要多少"},{en:"Can you give me a discount?",zh:"能便宜点吗"},{en:"OK, ten percent off.",zh:"好吧，打九折"},{en:"Deal.",zh:"成交"}]},
  { id:"market", category:"shopping", title:"逛菜市场", scene:"市场", lines:[
    {en:"How much is this?",zh:"这个多少钱"},{en:"Five yuan a kilo.",zh:"五元一公斤"},{en:"That's cheap.",zh:"真便宜"},{en:"I'll take two kilos.",zh:"我要两公斤"},{en:"Here's your change.",zh:"这是找您的钱"}]},

  /* ---------- 健康运动 ---------- */
  { id:"sports", category:"health", title:"运动", scene:"健康", lines:[
    {en:"Do you exercise often?",zh:"你经常运动吗"},{en:"I run twice a week.",zh:"我一周跑两次"},{en:"That's a good habit.",zh:"这习惯挺好"},{en:"Let's run together tomorrow.",zh:"明天一起跑吧"},{en:"Sure, at seven in the morning.",zh:"好啊，早上七点"}]},
  { id:"doctor", category:"health", title:"看医生", scene:"诊所", lines:[
    {en:"What's the problem?",zh:"哪里不舒服"},{en:"I have a headache.",zh:"我头疼"},{en:"How long have you had it?",zh:"疼多久了"},{en:"Since yesterday morning.",zh:"从昨天早上开始"},{en:"Take a rest and drink more water.",zh:"休息一下，多喝点水"}]},
  { id:"cold", category:"health", title:"感冒了", scene:"健康", lines:[
    {en:"I think I have a cold.",zh:"我好像感冒了"},{en:"Do you have a fever?",zh:"发烧吗"},{en:"A little.",zh:"有点"},{en:"Drink plenty of water.",zh:"多喝水"},{en:"I will, thanks.",zh:"我会的，谢谢"}]},
  { id:"sleep", category:"health", title:"睡眠不好", scene:"健康", lines:[
    {en:"I can't sleep well lately.",zh:"我最近睡不好"},{en:"Do you drink coffee at night?",zh:"你晚上喝咖啡吗"},{en:"Sometimes.",zh:"有时候"},{en:"Try to avoid it.",zh:"尽量别喝"},{en:"I'll try.",zh:"我试试"}]},
  { id:"gym", category:"health", title:"去健身房", scene:"健康", lines:[
    {en:"I go to the gym twice a week.",zh:"我一周去两次健身房"},{en:"That's great.",zh:"很好"},{en:"I want to start, too.",zh:"我也想开始"},{en:"Let's go together sometime.",zh:"改天一起去"},{en:"Sure, let's do it.",zh:"好啊"}]},
  { id:"eat-well", category:"health", title:"健康饮食", scene:"健康", lines:[
    {en:"I eat too much junk food.",zh:"我垃圾食品吃太多"},{en:"It's not good for you.",zh:"这对身体不好"},{en:"I know, but it's tasty.",zh:"我知道，但太好吃了"},{en:"Try more vegetables.",zh:"多吃点蔬菜"},{en:"OK, I'll try.",zh:"好，我试试"}]},

  /* ---------- 社交聚会 ---------- */
  { id:"weekend", category:"social", title:"周末计划", scene:"闲聊", lines:[
    {en:"What are you doing this weekend?",zh:"这周末打算干嘛"},{en:"I want to stay at home.",zh:"我想待在家里"},{en:"How about going for a walk?",zh:"出去走走怎么样"},{en:"That sounds nice.",zh:"听起来不错"},{en:"Let's meet at ten.",zh:"那十点见"}]},
  { id:"movie", category:"social", title:"聊电影", scene:"闲聊", lines:[
    {en:"Did you see the new movie?",zh:"你看那部新电影了吗"},{en:"Yes, I saw it last night.",zh:"看了，昨晚看的"},{en:"Was it interesting?",zh:"好看吗"},{en:"It was a bit long, but good.",zh:"有点长，不过挺好"},{en:"I want to see it too.",zh:"我也想看"}]},
  { id:"birthday", category:"social", title:"生日", scene:"聚会", lines:[
    {en:"Happy birthday!",zh:"生日快乐"},{en:"Thank you for coming.",zh:"谢谢你能来"},{en:"Here is a small gift.",zh:"这是个小礼物"},{en:"You shouldn't have!",zh:"太客气啦"},{en:"Make a wish and blow the candles.",zh:"许个愿吹蜡烛吧"}]},
  { id:"pet", category:"social", title:"聊宠物", scene:"闲聊", lines:[
    {en:"Do you have a pet?",zh:"你养宠物吗"},{en:"Yes, I have a cat.",zh:"有，我养了只猫"},{en:"What's its name?",zh:"它叫什么名字"},{en:"We call it Mimi.",zh:"叫咪咪"},{en:"It sounds very cute.",zh:"听起来很可爱"}]},
  { id:"invite", category:"social", title:"邀请朋友", scene:"社交", lines:[
    {en:"Are you free this Saturday?",zh:"这周六有空吗"},{en:"Yes, why?",zh:"有空，怎么了"},{en:"Let's have dinner together.",zh:"一起吃个饭吧"},{en:"Sounds great.",zh:"好啊"},{en:"I'll book a table.",zh:"我来订位子"}]},
  { id:"newfriend", category:"social", title:"认识新朋友", scene:"社交", lines:[
    {en:"This is my friend, Anna.",zh:"这是我的朋友安娜"},{en:"Hi, nice to meet you.",zh:"你好，很高兴认识你"},{en:"Nice to meet you, too.",zh:"我也是"},{en:"We work together.",zh:"我们在一起工作"},{en:"That's nice.",zh:"真好"}]},
  { id:"chat", category:"social", title:"好久不见", scene:"社交", lines:[
    {en:"Long time no see.",zh:"好久不见"},{en:"Yes, how have you been?",zh:"是啊，你最近怎么样"},{en:"Pretty busy, but good.",zh:"挺忙，不过挺好"},{en:"Same here.",zh:"我也是"},{en:"Let's catch up soon.",zh:"改天好好聊聊"}]},

  /* ---------- 情绪感受 ---------- */
  { id:"feelings", category:"emotion", title:"聊心情", scene:"闲聊", lines:[
    {en:"You look happy today.",zh:"你今天看起来很开心"},{en:"I got some good news.",zh:"我有个好消息"},{en:"What happened?",zh:"怎么了"},{en:"I passed the exam.",zh:"我考试通过了"},{en:"Congratulations!",zh:"恭喜你"}]},
  { id:"happy", category:"emotion", title:"开心", scene:"情绪", lines:[
    {en:"I'm so happy today.",zh:"我今天特别开心"},{en:"Why, what happened?",zh:"怎么了"},{en:"I got a new job.",zh:"我找到新工作了"},{en:"Congratulations!",zh:"恭喜"},{en:"Thank you!",zh:"谢谢"}]},
  { id:"worried", category:"emotion", title:"紧张担心", scene:"情绪", lines:[
    {en:"You look worried.",zh:"你看起来很担心"},{en:"I'm a bit nervous.",zh:"我有点紧张"},{en:"About what?",zh:"担心什么"},{en:"The interview tomorrow.",zh:"明天的面试"},{en:"You'll be fine.",zh:"你会没事的"}]},
  { id:"angry", category:"emotion", title:"有点生气", scene:"情绪", lines:[
    {en:"Are you upset?",zh:"你生气了吗"},{en:"Yes, a little.",zh:"是的，有点"},{en:"What happened?",zh:"怎么了"},{en:"Someone took my seat.",zh:"有人占了我的座位"},{en:"I understand.",zh:"我理解"}]},
  { id:"tired", category:"emotion", title:"疲惫", scene:"情绪", lines:[
    {en:"I'm so tired today.",zh:"我今天好累"},{en:"Did you sleep late?",zh:"昨晚熬夜了吗"},{en:"Yes, I worked late.",zh:"是的，工作到很晚"},{en:"Take a break.",zh:"休息一下吧"},{en:"I will, thanks.",zh:"我会的，谢谢"}]},
  { id:"calm", category:"emotion", title:"放松平静", scene:"情绪", lines:[
    {en:"Let's take a deep breath.",zh:"我们深呼吸一下"},{en:"That helps.",zh:"这样有用"},{en:"I feel calmer now.",zh:"我现在平静多了"},{en:"Good.",zh:"那就好"},{en:"Thanks for your help.",zh:"谢谢你的帮助"}]},

  /* ---------- 天气时间 ---------- */
  { id:"rain", category:"weather", title:"下雨了", scene:"天气", lines:[
    {en:"It's raining outside.",zh:"外面下雨了"},{en:"Did you bring an umbrella?",zh:"带伞了吗"},{en:"Yes, I did.",zh:"带了"},{en:"It's getting heavier.",zh:"雨越来越大了"},{en:"Let's wait a bit.",zh:"我们等一会儿吧"}]},
  { id:"hot", category:"weather", title:"天气炎热", scene:"天气", lines:[
    {en:"It's so hot today.",zh:"今天好热"},{en:"Let's turn on the fan.",zh:"把风扇打开吧"},{en:"I'll get some water.",zh:"我去拿点水"},{en:"Thanks, I'm thirsty.",zh:"谢谢，我渴了"},{en:"Here you are.",zh:"给你"}]},
  { id:"cold-weather", category:"weather", title:"天气寒冷", scene:"天气", lines:[
    {en:"It's freezing outside.",zh:"外面冷极了"},{en:"Put on your coat.",zh:"穿上外套"},{en:"I already did.",zh:"已经穿了"},{en:"Let's go inside.",zh:"我们进去吧"},{en:"Good idea.",zh:"好主意"}]},
  { id:"seasons", category:"weather", title:"聊季节", scene:"天气", lines:[
    {en:"Which season do you like?",zh:"你喜欢哪个季节"},{en:"I like autumn.",zh:"我喜欢秋天"},{en:"Why?",zh:"为什么"},{en:"It's cool and beautiful.",zh:"天气凉爽，景色美"},{en:"I like spring better.",zh:"我更喜欢春天"}]},
  { id:"cloudy", category:"weather", title:"多云转晴", scene:"天气", lines:[
    {en:"Is it going to be sunny?",zh:"会是晴天吗"},{en:"No, it's cloudy.",zh:"不，多云"},{en:"Will it rain tonight?",zh:"今晚下雨吗"},{en:"Maybe, take an umbrella.",zh:"可能会，带把伞吧"},{en:"OK, I will.",zh:"好，我会的"}]},

  /* ---------- 科技网络 ---------- */
  { id:"phone", category:"tech", title:"打电话", scene:"通话", lines:[
    {en:"Hello, is Tom there?",zh:"喂，汤姆在吗"},{en:"Sorry, he's not here now.",zh:"抱歉，他现在不在"},{en:"Can I leave a message?",zh:"我能留个口信吗"},{en:"Of course, go ahead.",zh:"当然，您说"},{en:"Please ask him to call me back.",zh:"请让他给我回个电话"}]},
  { id:"voicemail", category:"tech", title:"语音留言", scene:"通话", lines:[
    {en:"Please leave a message.",zh:"请留言"},{en:"This is Tom calling.",zh:"我是汤姆"},{en:"Call me when you're free.",zh:"有空给我回电话"},{en:"I'll do that.",zh:"我会的"},{en:"Thank you.",zh:"谢谢"}]},
  { id:"wrong-number", category:"tech", title:"打错电话", scene:"通话", lines:[
    {en:"Is this Mary?",zh:"是玛丽吗"},{en:"Sorry, wrong number.",zh:"抱歉，打错了"},{en:"Oh, I'm sorry.",zh:"哦，对不起"},{en:"No problem.",zh:"没事"},{en:"Have a good day.",zh:"祝你愉快"}]},
  { id:"text", category:"tech", title:"发消息", scene:"手机", lines:[
    {en:"Did you get my message?",zh:"收到我的消息了吗"},{en:"Yes, I did.",zh:"收到了"},{en:"Why didn't you reply?",zh:"怎么没回"},{en:"I was busy.",zh:"我刚才忙"},{en:"OK, I understand.",zh:"好，我理解"}]},
  { id:"appointment", category:"tech", title:"电话预约", scene:"通话", lines:[
    {en:"I'd like to make an appointment.",zh:"我想预约"},{en:"What time works for you?",zh:"你什么时间方便"},{en:"Tomorrow afternoon.",zh:"明天下午"},{en:"That's fine.",zh:"可以"},{en:"See you then.",zh:"到时候见"}]},
  { id:"app", category:"tech", title:"用手机 App", scene:"手机", lines:[
    {en:"I can't open this app.",zh:"这个应用打不开"},{en:"Try restarting your phone.",zh:"试试重启手机"},{en:"I already did.",zh:"已经试过了"},{en:"Maybe it needs an update.",zh:"可能需要更新"},{en:"OK, I'll check.",zh:"好，我看看"}]}
];
