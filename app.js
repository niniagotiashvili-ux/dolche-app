(function () {
  "use strict";

  const STORAGE_KEY = "dolche_assistant_v1";
  const STALE_DAYS_THRESHOLD = 30;
  const MS_PER_DAY = 24 * 60 * 60 * 1000;

  const TEXTS = {
    staleWarning:
      "ყურადღება: Excel ფაილი 30 დღეზე მეტი ხნის წინ არის ატვირთული. გთხოვთ, განაახლოთ მონაცემები.",
    incompleteReply:
      "პასუხი მზად არ არის: შევსებული არ არის ყველა საჭირო მონაცემი.",
    validationPrefix: "შემოწმების გაფრთხილება:"
  };

  /* -------------------------------------------------------------------------
   * Content Studio Offline Knowledge Base (Separate for Both Businesses)
   * ---------------------------------------------------------------------- */
  const CONTENT_PROFILES = {
    pizzeria: {
      businessLabel: "პიცერია დოლჩე",
      subtitle: "პიცერია და კაფე-ბარი — გემო, მეგობრული გარემო და ცხელი ღუმელი",
      principles: [
        "ტონი უნდა იყოს თბილი, სტუმართმოყვარე და ცოცხალი — ისე, როგორც მეგობრების მოწვევა ვახშამზე.",
        "აქცენტი გააკეთეთ ახალ ცომზე, ცხელ ღუმელზე, წელვად ყველზე და ყავა/კოქტეილების განწყობაზე.",
        "წერეთ მარტივი, ბუნებრივი ქართულით — ზედმეტი ოფიციალური ტერმინების გარეშე.",
        "ყოველ პოსტს ჰქონდეს ერთი მკაფიო ნაბიჯი: მოსვლა, მაგიდის დაჯავშნა, შეკვეთა ან მენიუს ნახვა."
      ],
      channelRules: {
        facebook:
          "Facebook-ზე მუშაობს 3-5 წინადადებიანი თბილი ტექსტი, მკაფიო პრაქტიკული დეტალებით (საათები, მისამართი) და მეგობრების მონიშვნის მოწოდებით.",
        instagram:
          "Instagram-ზე პირველი 1 ხაზი უნდა იყოს ძლიერი ჰუკი, ტექსტი — მოკლე და ჰაეროვანი, ბოლოს კი 4-6 თემატური ჰეშთეგი.",
        tiktok:
          "TikTok-ზე მთავარია პირველი 2 წამის ვიზუალური მოძრაობა (ყველის გაწელვა, ცომის გაბრტყელება, კოქტეილის დასხმა) და მოკლე ტექსტი კადრზე.",
        plan:
          "ზოგადი პოსტ-გეგმა გეხმარებათ კვირის განმავლობაში 4 განსხვავებული თემის მონაცვლეობით გაშვებაში, რომ გვერდი ერთფეროვანი არ გახდეს."
      },
      weeklyPlan: [
        {
          day: "ორშაბათი / სამშაბათი — გემო და პროდუქტი",
          text: "საფირმო პიცის ან ცხელი კერძის ახლო ფოტო/ვიდეო — რატომ უყვართ სტუმრებს ეს გემო."
        },
        {
          day: "ოთხშაბათი — კულისები",
          text: "მოკლე Reels/TikTok სამზარეულოდან: ცომის მომზადება, ღუმელში შედება, ახალი ინგრედიენტები."
        },
        {
          day: "პარასკევი — საღამოს ატმოსფერო (კაფე-ბარი)",
          text: "კოქტეილი, ყავა, დესერტი ან მეგობრების მაგიდა — მოწვევა უიქენდის გასატარებლად."
        },
        {
          day: "კვირა — შეთავაზება ან პრაქტიკული ინფო",
          text: "ოჯახური/მეგობრების კომბო, მისამართი, სამუშაო საათები და მიტანის/დაჯავშნის პირობები."
        }
      ],
      pillars: [
        {
          id: "signature_pizza",
          title: "🍕 საფირმო პიცა და ღუმელი",
          desc: "გემოს ისტორია, ყველი, ცხელი ღუმელი",
          topics: [
            {
              id: "cheese_pull",
              title: "ცხელი პიცა და წელვადი ყველი",
              angle: "მაყურებელმა უნდა „იგრძნოს“ სითბო და ხრაშუნა ცომი პირველივე წამიდან.",
              hooks: {
                formal: [
                  "არაფერი სჯობს ღუმელიდან ახლად გამოღებული პიცის სურნელს 🍕🔥",
                  "დღის საუკეთესო მომენტი მაშინ იწყება, როცა ცხელი პიცის პირველ ნაჭერს იღებთ ✨"
                ],
                informal: [
                  "როცა ღუმელიდან ახალი პიცა გამოდის, სხვა გეგმები უბრალოდ ჩერდება 🍕🔥",
                  "ერთი ნაჭერი ცხელი პიცა და განწყობა მაშინვე იცვლება ✨"
                ]
              },
              bodies: {
                formal:
                  "„პიცერია დოლჩეში“ თითოეული პიცა მზადდება ხელით გაწელილი ცომით, სურნელოვანი სოუსითა და უხვი ყველით — ზუსტად ისე, როგორც ნამდვილ იტალიურ საღამოს შეეფერება.",
                informal:
                  "„დოლჩეში“ ყოველ პიცას სულით და გულით ვაცხობთ — ხრაშუნა კიდეები, ნაზი ცომი და უხვი ყველი, რომელიც პირველივე ლუკმაში იგრძნობა."
              },
              ctas: {
                formal: "გვესტუმრეთ დღეს ან მოგვწერეთ შეტყობინება მაგიდის დასაჯავშნად და შეკვეთისთვის.",
                informal: "გამოგვიარე დღეს ან მოგვწერე მესენჯერში — ცხელი პიცა უკვე გელოდება!"
              },
              en: {
                hooks: [
                  "Nothing beats the aroma of freshly baked pizza straight out of the oven 🍕🔥",
                  "The best part of the day starts with your first hot slice of pizza ✨"
                ],
                body: "At Dolce Pizzeria, every pizza is crafted with hand-stretched dough, fragrant sauce, and generous melted cheese — just right for a true Italian evening.",
                cta: "Visit us today or message us to reserve a table or place an order."
              },
              media: {
                format: "ვერტიკალური ვიდეო (Reels / TikTok 9:16, 7–12 წამი) ან კარუსელი (4:5)",
                framing: "ახლო კადრი (Close-up) 45°-იანი კუთხით — ნაჭრის აწევისა და ყველის გაწელვის მომენტი.",
                lighting: "თბილი განათება (დღის სინათლე ფანჯრიდან ან თბილი საღამოს ნათება). მოერიდეთ ცივ თეთრ ლედს.",
                shots:
                  "1) ღუმელიდან პიცის გამოღება ნიჩბით;\n2) პიცის დაჭრა და ხრაშუნის ხმა;\n3) ნაჭრის ნელი აწევა ყველის წელვით;\n4) მაგიდაზე დადებული მთლიანი პიცა სასმელთან ერთად.",
                overlay:
                  "ტექსტი კადრზე: „ღუმელიდან პირდაპირ მაგიდაზე 🍕“ • აუდიო: ღუმელის/დაჭრის ბუნებრივი ხმა + მსუბუქი იტალიური ან აკუსტიკური მელოდია."
              }
            },
            {
              id: "dough_craft",
              title: "ხელით მომზადებული ცომი და სუფთა ინგრედიენტები",
              angle: "ხარისხის ჩვენება რეკლამის გარეშე — რატომ არის ცომი მსუბუქი და გემრიელი.",
              hooks: {
                formal: [
                  "კარგი პიცის საიდუმლო ყოველთვის ცომიდან იწყება 🌾",
                  "რატომ არის ჩვენი პიცა ასეთი მსუბუქი და ჰაეროვანი? პასუხი სამზარეულოშია 👇"
                ],
                informal: [
                  "იცი, რა ხდის ჩვენს პიცას განსაკუთრებულს? ცომი, რომელსაც დრო და სიყვარული სჭირდება 🌾",
                  "კარგი პიცა ცომით იწყება — ნახე, როგორ მზადდება შენი საყვარელი გემო 👇"
                ]
              },
              bodies: {
                formal:
                  "ჩვენთვის მნიშვნელოვანია თითოეული დეტალი: დასვენებული ცომი, ახალი ბოსტნეული და ხარისხიანი ყველი, რათა სტუმრობა ყოველ ჯერზე დაუვიწყარი იყოს.",
                informal:
                  "არანაირი კომპრომისი ინგრედიენტებზე — ნაზი, ჰაეროვანი ცომი და ახალი პროდუქტები ყოველდღე."
              },
              ctas: {
                formal: "გვეწვიეთ და თავად დააგემოვნეთ განსხვავება. კითხვებისთვის მოგვწერეთ შეტყობინება.",
                informal: "მოდი და თავად გასინჯე! თუ რამე გაინტერესებს, მოგვწერე პირადში."
              },
              en: {
                hooks: [
                  "The secret of great pizza always begins with the dough 🌾",
                  "Why is our pizza so light and airy? The answer is in our kitchen 👇"
                ],
                body: "Every detail matters to us: rested artisan dough, fresh vegetables, and quality cheese so every visit tastes unforgettable.",
                cta: "Stop by and taste the difference yourself, or write to us with any questions."
              },
              media: {
                format: "მოკლე პროცესის ვიდეო (10–15 წამი) ან 3-ფოტოიანი კარუსელი",
                framing: "ზემოდან ხედი (Top-down) და ხელების მოძრაობა ახლო პლანით.",
                lighting: "ბუნებრივი დღის განათება სამზარეულოს მაგიდაზე — ფქვილის ნაწილაკები კარგად ჩანს კონტრასტში.",
                shots:
                  "1) ცომის გაბრტყელება ხელით;\n2) პომიდვრის სოუსის წრიული დასხმა კოვზით;\n3) მოცარელასა და ბაზილიკის დალაგება;\n4) გამომცხვარი შედეგი.",
                overlay: "ტექსტი კადრზე: „3 ინგრედიენტი. 0 კომპრომისი.“ • აუდიო: რიტმული მსუბუქი ფონური მუსიკა."
              }
            }
          ]
        },
        {
          id: "cafe_bar_mood",
          title: "☕ კაფე-ბარი და საღამო",
          desc: "ყავა, დესერტი, კოქტეილები და განწყობა",
          topics: [
            {
              id: "coffee_break",
              title: "დილის/შუადღის ყავა და მყუდრო კუთხე",
              angle: "დოლჩე არა მხოლოდ პიცერიაა, არამედ კომფორტული კაფე-ბარი დღის შესვენებისთვისაც.",
              hooks: {
                formal: [
                  "დღის პაუზა სურნელოვანი ყავით ბევრად სასიამოვნოა ☕✨",
                  "თუ მყუდრო ადგილს ეძებთ შეხვედრისთვის ან მშვიდი შესვენებისთვის — გელოდებით 🌿"
                ],
                informal: [
                  "ერთი ფინჯანი არომატული ყავა და დღეც ლაგდება ☕💛",
                  "თუ გინდა ცოტა ხნით ქალაქის ხმაურს მოწყდე — შემოიარე დოლჩეში ✨"
                ]
              },
              bodies: {
                formal:
                  "„პიცერია დოლჩეში“ შეგიძლიათ არა მხოლოდ უგემრიელესი პიცა მიირთვათ, არამედ დატკბეთ არომატული ყავით, დესერტითა და მშვიდი კაფე-ბარის ატმოსფეროთი.",
                informal:
                  "აქ ყავის სურნელი, გემრიელი დესერტები და მყუდრო მაგიდები ერთმანეთს იდეალურად ერწყმის."
              },
              ctas: {
                formal: "შემოგვიარეთ დღის ნებისმიერ მონაკვეთში — სიამოვნებით გიმასპინძლებთ.",
                informal: "გამოიყოლე მეგობარი ან ლეპტოპი და შემოგვიარე ყავაზე!"
              },
              en: {
                hooks: [
                  "A daytime pause is always better with freshly brewed coffee ☕✨",
                  "Looking for a cozy spot for a quiet break or meeting? Welcome to Dolce 🌿"
                ],
                body: "At Dolce Pizzeria & Cafe-Bar, you can enjoy not only fresh pizza, but also aromatic coffee, desserts, and a calm, welcoming atmosphere.",
                cta: "Drop by anytime during the day — we will be happy to host you."
              },
              media: {
                format: "ვერტიკალური ფოტო (4:5) ან 5-წამიანი ესთეტიკური Reels",
                framing: "45°-იანი მაგიდის კადრი: ფინჯანი წინა პლანზე, ფონზე მსუბუქად გაბუნდოვნებული ინტერიერი.",
                lighting: "რბილი დილის ან შუადღის შუქი; მოერიდეთ მკვეთრ ჩრდილებს.",
                shots:
                  "1) ლატე-არტის დასხმა;\n2) ყავა და დესერტი/ნაჭერი ერთ კადრში;\n3) მყუდრო მაგიდა და ინტერიერის დეტალი.",
                overlay: "ტექსტი კადრზე: „შენი მყუდრო პაუზა ☕“ • აუდიო: მშვიდი Lo-Fi ან აკუსტიკური ჯაზი."
              }
            },
            {
              id: "evening_drinks",
              title: "საღამოს კოქტეილები და მეგობრული შეკრება",
              angle: "ემოციური დაპატიჟება საღამოს გასატარებლად — მეგობრები, საუბარი, ბარი.",
              hooks: {
                formal: [
                  "საღამოს გეგმები ჯერ არ გაქვთ? იდეალური ატმოსფერო უკვე გელოდებათ 🍹🍕",
                  "მეგობრებთან ერთად გატარებული საღამო გემრიელი სუფრით იწყება ✨"
                ],
                informal: [
                  "მონიშნე ის მეგობარი, ვისთან ერთადაც დღეს საღამოს უნდა შეხვდე 🍹👇",
                  "საღამოს გემრიელი პიცა და ცივი კოქტეილი — მეტი რა გინდა კარგი განწყობისთვის? ✨"
                ]
              },
              bodies: {
                formal:
                  "ჩვენს კაფე-ბარში საღამოობით განსაკუთრებული სიმყუდროვეა: ცხელი კერძები, გამაგრილებელი სასმელები და სასიამოვნო მუსიკა.",
                informal:
                  "სამსახურის ან ლექციების შემდეგ საუკეთესო ადგილი განტვირთვისთვის — ცხელი პიცა, სასმელები და კარგი მუსიკა."
              },
              ctas: {
                formal: "მაგიდის დასაჯავშნად მოგვწერეთ პირად შეტყობინებაში.",
                informal: "დაჯავშნე მაგიდა მესენჯერში, რომ შენი ადგილი დაგხვდეს!"
              },
              en: {
                hooks: [
                  "No plans for tonight yet? A warm evening atmosphere is waiting for you 🍹🍕",
                  "Great evenings with friends always start around a delicious table ✨"
                ],
                body: "Evenings at our cafe-bar bring cozy vibes, hot dishes straight from the oven, refreshing drinks, and good music.",
                cta: "Message us directly to reserve your table for tonight."
              },
              media: {
                format: "მოკლე დინამიური Reels / TikTok (8–12 წამი)",
                framing: "ბარმენის ხელები + ჭიქების შეჯახების (Cheers) კადრი საშუალო პლანზე.",
                lighting: "თბილი საღამოს ნათება, ბარის ნათურების ბოკე ფონზე.",
                shots:
                  "1) ყინულის ჩაყრა ჭიქაში და კოქტეილის დასხმა;\n2) გარნირი (ფორთოხალი/პიტნა);\n3) მაგიდაზე მეგობრების ჭიქების შეხვედრა პიცასთან ერთად.",
                overlay: "ტექსტი კადრზე: „საღამო დოლჩეში 🥂“ • აუდიო: ენერგიული, მაგრამ თბილი საღამოს ტრეკი."
              }
            }
          ]
        },
        {
          id: "behind_scenes",
          title: "👨‍🍳 კულისები და გუნდი",
          desc: "სამზარეულო, შეფი და ნდობა",
          topics: [
            {
              id: "kitchen_rhythm",
              title: "ერთი წუთი ჩვენს სამზარეულოში",
              angle: "ადამიანური სახე ზრდის ნდობას — აჩვენეთ გუნდი და სისუფთავე.",
              hooks: {
                formal: [
                  "გაიცანით გარემო, სადაც თქვენი საყვარელი კერძები მზადდება 👨‍🍳",
                  "ყოველი შეკვეთის უკან ყურადღებიანი გუნდი და შრომა დგას ✨"
                ],
                informal: [
                  "შეიხედე ჩვენს სამზარეულოში — აი, ასე იწყება შენი საყვარელი პიცის გზა 👀🍕",
                  "აი, ვინ ქმნის ყოველდღე იმ გემოს, რომელიც ასე გიყვარს 👨‍🍳🔥"
                ]
              },
              bodies: {
                formal:
                  "ჩვენთვის მთავარია სისუფთავე, სიზუსტე და კეთილგანწყობა — თითოეული შეკვეთა მზადდება განსაკუთრებული პასუხისმგებლობით.",
                informal:
                  "აქ ყველა დეტალი წინასწარ გათვლილია, რომ მაგიდასთან ან კართან ზუსტად ის ხარისხი მიიღო, რასაც ელოდები."
              },
              ctas: {
                formal: "მადლობა ნდობისთვის! გელით „პიცერია დოლჩეში“.",
                informal: "გვიხარია, რომ ჩვენი სტუმარი ხარ — მალე გნახავთ!"
              },
              en: {
                hooks: [
                  "Step inside the kitchen where your favorite dishes are made 👨‍🍳",
                  "Behind every order stands a dedicated team who cares about every detail ✨"
                ],
                body: "Cleanliness, care, and consistency come first for us — every dish is prepared with attention so you always get the quality you expect.",
                cta: "Thank you for trusting us — we look forward to welcoming you at Dolce Pizzeria."
              },
              media: {
                format: "ვერტიკალური ვიდეო (10–15 წამი) სწრაფი მონტაჟით",
                framing: "მხრის სიმაღლიდან გადაღებული კადრები + გუნდის წევრის ღიმილიანი პორტრეტი.",
                lighting: "სუფთა, ნათელი სამზარეულოს განათება.",
                shots:
                  "1) შეფის ღიმილი და სამუშაო მაგიდის მომზადება;\n2) ინგრედიენტების სწრაფი აწყობა;\n3) მზა ყუთის დახურვა ან თეფშის გაფორმება.",
                overlay: "ტექსტი კადრზე: „გემო იწყება გუნდიდან“ • აუდიო: დინამიური ფონური ბიტი."
              }
            }
          ]
        },
        {
          id: "offers_practical",
          title: "📍 შეთავაზებები და პრაქტიკული ინფო",
          desc: "ლოკაცია, საათები, მიტანა და მენიუ",
          topics: [
            {
              id: "visit_or_delivery",
              title: "მისამართი, სამუშაო საათები და სწრაფი შეკვეთა",
              angle: "ახალმა მომხმარებელმა 5 წამში უნდა გაიგოს სად ხართ და როგორ შეუკვეთოს.",
              hooks: {
                formal: [
                  "შეინახეთ ეს პოსტი, რომ მარტივად გვიპოვოთ 📍🍕",
                  "როცა გემრიელი სადილი ან ვახშამი გჭირდებათ — ჩვენი კარი ღიაა ✨"
                ],
                informal: [
                  "შეინახე პოსტი, რომ შემდეგ ჯერზე მისამართის ძებნა არ დაგჭირდეს 📍🍕",
                  "მოდი ადგილზე ან შეუკვეთე — აი, ყველა საჭირო ინფო ერთ პოსტში 👇"
                ]
              },
              bodies: {
                formal:
                  "შეგიძლიათ გვესტუმროთ ადგილზე მყუდრო გარემოში ან ისარგებლოთ სწრაფი შეკვეთით. ყველა მნიშვნელოვანი დეტალი ქვემოთ არის მოცემული.",
                informal:
                  "გინდა ადგილზე მეგობრებთან ერთად ჩაჯდე, თუ სახლში გირჩევნია ცხელი პიცა? ორივე ვარიანტი მარტივია!"
              },
              ctas: {
                formal: "მოგვწერეთ შეტყობინება მენიუს სანახავად ან შეკვეთის გასაფორმებლად.",
                informal: "მოგვწერე მესენჯერში და მაშინვე გიპასუხებთ!"
              },
              en: {
                hooks: [
                  "Save this post so you can find us easily anytime 📍🍕",
                  "Whenever you are craving a delicious lunch or dinner — our doors are open ✨"
                ],
                body: "Join us in a cozy dine-in setting or order quickly — everything you need to visit or reach us is right below.",
                cta: "Write to us anytime to view the menu or place an order."
              },
              media: {
                format: "კარუსელი (2-3 ფოტო) ან ექსტერიერი+ინტერიერი ვიდეო",
                framing: "პირველი კადრი: გარე ფასადი/შესასვლელი რომ ადვილად იცნონ ქუჩიდან; მეორე: შიდა სივრცე და მაგიდა.",
                lighting: "მკაფიო დღის ან თბილი საღამოს განათება (წარწერა კარგად უნდა იკითხებოდეს).",
                shots:
                  "1) შესასვლელი / ლოგო ქუჩიდან;\n2) მთავარი დარბაზი;\n3) საფირმო პიცა მაგიდაზე.",
                overlay: "ტექსტი კადრზე: „სად გვიპოვოთ 📍“ • აუდიო: მსუბუქი პოზიტიური ფონი."
              }
            }
          ]
        }
      ]
    },

    catering: {
      businessLabel: "ქეითერინგი / ლა ფურშე",
      subtitle: "კორპორატიული ღონისძიებები, დაბადების დღეები და დახვეწილი ფურშეტები",
      principles: [
        "მთავარი გზავნილი: „თქვენ დატკბით სტუმრებთან ურთიერთობით — სუფრაზე და სერვისზე ჩვენ ვიზრუნებთ“.",
        "კომუნიკაცია უნდა იყოს სანდო, ორგანიზებული და ესთეტიკური — კლიენტი ყიდულობს სიმშვიდეს და ვიზუალურ ეფექტს.",
        "მიეცით კონკრეტული ორიენტირები: რა ფორმატის ღონისძიებებს უხდება, რამდენ სტუმარზეა და რა შედის სერვისში.",
        "მოწოდებაში სთხოვეთ 3 მარტივი დეტალი: თარიღი, სტუმრების რაოდენობა და ლოკაცია."
      ],
      channelRules: {
        facebook:
          "Facebook-ზე კარგად მუშაობს სტრუქტურირებული ჩამონათვალი (რას მოიცავს ფურშეტი, ვისთვისაა) + ჯავშნის პირობები.",
        instagram:
          "Instagram-ზე მთავარია ესთეტიკა: სიმეტრიული ფურშეტის ფოტო/ვიდეო, მოკლე ელეგანტური ტექსტი და შენახვის მოწოდება.",
        tiktok:
          "TikTok-ზე აჩვენეთ „მანამდე და შემდეგ“ (ცარიელი მაგიდა → სრულად გაწყობილი ფურშეტი) — ეს ყველაზე მაღალ ნდობას ქმნის.",
        plan:
          "ზოგადი პოსტ-გეგმა აბალანსებს ვიზუალურ პორტფოლიოს, კორპორატიულ შეთავაზებებს, კერძო ივენთებს და სერვისის დეტალებს."
      },
      weeklyPlan: [
        {
          day: "ორშაბათი — კორპორატიული ფორმატი",
          text: "კოფი-ბრეიქი, ტრენინგი ან ოფისის შეხვედრა — როგორ ვაწყობთ სწრაფად და აკურატულად."
        },
        {
          day: "ოთხშაბათი — მენიუსა და პორციების ესთეტიკა",
          text: "ფინგერ-ფუდის, კანაპეს ან ტკბილი სეტის დეტალური ფოტო/ვიდეო."
        },
        {
          day: "პარასკევი — კერძო წვეულება / დაბადების დღე",
          text: "როგორ გამოიყურება სრული ფურშეტი სახლში, ეზოში ან ივენთ-სივრცეში."
        },
        {
          day: "კვირა — პროცესი და დაჯავშნა",
          text: "მომზადება-მიწოდება-გაწყობის ეტაპები და მოწოდება მომავალი კვირის ჯავშნებისთვის."
        }
      ],
      pillars: [
        {
          id: "buffet_aesthetics",
          title: "🥂 ფურშეტის ესთეტიკა და მენიუ",
          desc: "ფინგერ-ფუდი, კანაპე, ვიზუალური სტანდარტი",
          topics: [
            {
              id: "finger_food_art",
              title: "დახვეწილი ფინგერ-ფუდი და ფერთა ჰარმონია",
              angle: "დაანახეთ დეტალები: სუფთა პორციები, მარტივად ასაღები ფორმატი, ვიზუალური პრემიუმობა.",
              hooks: {
                formal: [
                  "ფურშეტი, რომელიც სტუმრებს პირველივე შეხედვით ხიბლავს 🥂✨",
                  "როცა თითოეული ლუკმა გემოსთან ერთად ესთეტიკურ სიამოვნებასაც ქმნის 🌿"
                ],
                informal: [
                  "ფურშეტი, რომლის სუფრასთანაც ყველა ფოტოს იღებს 📸🥂",
                  "დეტალები, რომლებიც ნებისმიერ წვეულებას განსაკუთრებულ დონეზე აჰყავს ✨"
                ]
              },
              bodies: {
                formal:
                  "„ლა ფურშეს“ გუნდი ქმნის მრავალფეროვან კანაპეებს, ფინგერ-ფუდსა და დესერტის სეტებს, სადაც დაცულია გემოს, სიახლისა და ვიზუალური აკურატულობის ბალანსი.",
                informal:
                  "თითოეული კანაპე და ფინგერ-ფუდი ისეა აწყობილი, რომ მაგიდა გამოიყურებოდეს დახვეწილად, სტუმრებისთვის კი მაქსიმალურად კომფორტული იყოს."
              },
              ctas: {
                formal: "მენიუსა და პერსონაზე გათვლილი შეთავაზებისთვის მოგვწერეთ სტუმრების რაოდენობა და თარიღი.",
                informal: "მოგვწერე თარიღი და სტუმრების რაოდენობა — ჩვენ მოგირგებთ იდეალურ მენიუს!"
              },
              en: {
                hooks: [
                  "A buffet table that captivates your guests at first glance 🥂✨",
                  "Where every bite brings together fresh taste and refined presentation 🌿"
                ],
                body: "La Fourchette Catering designs curated canapés, finger food, and dessert assortments balancing flavor, freshness, and visual elegance.",
                cta: "Send us your event date and guest count for a tailored per-person menu quote."
              },
              media: {
                format: "4:5 მაღალი ხარისხის ფოტო-კარუსელი ან ნელი პანორამული Reels (9:16)",
                framing: "პირველი კადრი: მთლიანი მაგიდის სიმეტრიული ხედი 45°-ით; შემდეგი კადრები: კანაპეს მაკრო-დეტალები.",
                lighting: "სუფთა, თანაბარი დღის განათება, ნეიტრალური ფონი (თეთრი, კრემისფერი, ხე), ფერების სიზუსტე.",
                shots:
                  "1) მთლიანი გაწყობილი ფურშეტის მაგიდა;\n2) მარილიანი ფინგერ-ფუდის სეტის ახლო კადრი;\n3) ტკბილი მინი-დესერტების რიგი;\n4) სერვირების ჭურჭელი და დეკორი.",
                overlay: "ტექსტი კადრზე: „ესთეტიკა ყველა დეტალში 🥂“ • აუდიო: მშვიდი ინსტრუმენტული/ლაუნჯ მელოდია."
              }
            }
          ]
        },
        {
          id: "corporate_events",
          title: "💼 კორპორატიული და კოფი-ბრეიქი",
          desc: "ოფისები, კონფერენციები, პრეზენტაციები",
          topics: [
            {
              id: "coffee_break_pro",
              title: "პუნქტუალური კოფი-ბრეიქი ოფისებისა და კონფერენციებისთვის",
              angle: "ბიზნესისთვის მთავარია დროულობა, უხმაურო გაწყობა და წარმომადგენლობითი სუფრა.",
              hooks: {
                formal: [
                  "გეგმავთ კონფერენციას, ტრენინგს ან გუნდურ შეხვედრას? კოფი-ბრეიქი ჩვენზეა ☕💼",
                  "პროფესიონალური შეხვედრა მოწესრიგებული ფურშეტით კიდევ უფრო ეფექტურია ✨"
                ],
                informal: [
                  "ოფისის შეხვედრა ან პრეზენტაცია გაქვთ? დაიტოვეთ ორგანიზების სიმშვიდე ☕💼",
                  "იდეალური კოფი-ბრეიქი გუნდისთვის — დროულად, სუფთად და გემრიელად ✨"
                ]
              },
              bodies: {
                formal:
                  "უზრუნველვყოფთ სრულ კორპორატიულ ქეითერინგს: ზუსტ დროზე მიწოდებას, სუფრის ადგილზე გაწყობასა და სტუმრების რაოდენობაზე მორგებულ მენიუს.",
                informal:
                  "თქვენ მხოლოდ პრეზენტაციაზე და სტუმრებზე იფიქრეთ — ჩვენ ზუსტად დათქმულ დროს მოვალთ და ყველაფერს აკურატულად გავაწყობთ."
              },
              ctas: {
                formal: "მოგვწერეთ კომპანიის მოთხოვნა და მიიღეთ დეტალური შეთავაზება.",
                informal: "მოგვწერე თარიღი და მონაწილეთა რაოდენობა — სწრაფად მოგიმზადებთ ვარიანტებს!"
              },
              en: {
                hooks: [
                  "Planning a conference, training, or team meeting? Let us handle the coffee break ☕💼",
                  "A well-organized buffet makes every business gathering run even smoother ✨"
                ],
                body: "We deliver complete corporate catering: punctual arrival, neat on-site setup, and a menu tailored to your team size.",
                cta: "Message us with your event date and guest count to receive a detailed offer."
              },
              media: {
                format: "Reels „გაწყობის პროცესი“ ან კარუსელი სუფთა ბიზნეს-გარემოში",
                framing: "ფართო კადრი მაგიდის გაწყობიდან, შემდეგ საშუალო პლანი ყავა-ჩაისა და სენდვიჩების ზონაზე.",
                lighting: "ნათელი საოფისე ან საკონფერენციო განათება, ცივი ლურჯი ტონების გარეშე.",
                shots:
                  "1) ცარიელი მაგიდა → სუფრა და სადგამები;\n2) კრუასანების, მინი-სენდვიჩების და ხილის დალაგება;\n3) ფინჯანი ყავისა და სუფთა სერვირების ფინალური კადრი.",
                overlay: "ტექსტი კადრზე: „კორპორატიული ქეითერინგი • ზუსტად დროზე“ • აუდიო: მშვიდი თანამედროვე ფონი."
              }
            }
          ]
        },
        {
          id: "private_parties",
          title: "🎂 დაბადების დღეები და წვეულებები",
          desc: "სახლი, ივენთ-სივრცე, საოჯახო დღესასწაულები",
          topics: [
            {
              id: "birthday_buffet",
              title: "დაბადების დღის ფურშეტი ზედმეტი ფუსფუსის გარეშე",
              angle: "იუბილარმა არ უნდა გაატაროს დღე სამზარეულოში — ფურშეტი ათავისუფლებს მასპინძელს.",
              hooks: {
                formal: [
                  "გსურთ დაბადების დღეზე სტუმრებთან ერთად იყოთ და არა სამზარეულოში? 🎂🥂",
                  "ლამაზი და გემრიელი ფურშეტი თქვენი განსაკუთრებული დღისთვის ✨"
                ],
                informal: [
                  "შენს დაბადების დღეზე შენ უნდა ისვენებდე — სუფრას ჩვენ მივხედავთ 🎂🥂",
                  "სტუმრები მოდიან, მაგიდა უკვე იდეალურად გაწყობილია — აი, ასეთი მარტივია ✨"
                ]
              },
              bodies: {
                formal:
                  "მოგიმზადებთ დაბადების დღის ან წვეულების ფურშეტს როგორც სახლში, ისე ივენთ-სივრცეში — ბავშვებისა და უფროსების გემოვნების გათვალისწინებით.",
                informal:
                  "სახლში იხდი, აგარაკზე თუ ივენთ-სივრცეში — მოგიტანთ და გავაწყობთ სრულ ფურშეტს, შენ კი მხოლოდ სტუმრების დახვედრა დაგრჩება."
              },
              ctas: {
                formal: "მოგვწერეთ წვეულების თარიღი და სტუმრების სავარაუდო რაოდენობა პერსონაზე ფასის გასაგებად.",
                informal: "მოგვწერე რამდენ სტუმარს ელოდები და როდის — ახლავე გამოგიგზავნით პერსონის ფასებს!"
              },
              en: {
                hooks: [
                  "Want to spend your birthday with your guests instead of in the kitchen? 🎂🥂",
                  "An elegant, delicious buffet setup for your special celebration ✨"
                ],
                body: "Whether at home or at an event venue, we prepare and style a complete birthday or private party buffet tailored for all ages.",
                cta: "Message us your celebration date and estimated guest count for per-person pricing."
              },
              media: {
                format: "Before / After ვიდეო (TikTok / Reels, 10–14 წამი) ან თბილი ფოტო-კოლაჟი",
                framing: "ერთი და იგივე რაკურსიდან გადაღებული „ცარიელი მაგიდა → სავსე სადღესასწაულო ფურშეტი“.",
                lighting: "თბილი, სადღესასწაულო განათება; სანთლები ან ყვავილები მაგიდაზე დამატებით სითბოს ქმნის.",
                shots:
                  "1) ცარიელი მაგიდა ლოკაციაზე;\n2) ხელის გაწკაპუნება ან სუფრის გადაფარება — გადასვლა სრულ ფურშეტზე;\n3) ტკბილი და მარილიანი კერძების ახლო კადრები.",
                overlay: "ტექსტი კადრზე: „დაბადების დღე სტრესის გარეშე 🎉“ • აუდიო: სადღესასწაულო მსუბუქი მელოდია."
              }
            }
          ]
        },
        {
          id: "service_booking",
          title: "🚚 სერვისი, პროცესი და დაჯავშნა",
          desc: "როგორ მუშაობს შეკვეთა, მიწოდება და გაწყობა",
          topics: [
            {
              id: "turnkey_steps",
              title: "როგორ ვგეგმავთ თქვენს ფურშეტს 3 მარტივ ნაბიჯში",
              angle: "ხსნის შიშს პირველად შემკვეთებში — ყველაფერი გამჭვირვალე და მარტივია.",
              hooks: {
                formal: [
                  "ფურშეტის დაკვეთა იმაზე მარტივია, ვიდრე გგონიათ — სულ 3 ნაბიჯი 📋✨",
                  "როგორ იქმნება თქვენი ღონისძიების სუფრა შეკვეთიდან სერვირებამდე 👇"
                ],
                informal: [
                  "პირველად უკვეთავ ფურშეტს? ნახე, რა მარტივად ხდება ყველაფერი 3 ნაბიჯში 👇",
                  "შენ ირჩევ თარიღს, დანარჩენს ჩვენ ვაწყობთ — აი, როგორ მუშაობს ჩვენი სერვისი ✨"
                ]
              },
              bodies: {
                formal:
                  "1) გვიზიარებთ თარიღს, ლოკაციასა და სტუმრების რაოდენობას;\n2) ერთად ვარჩევთ მენიუსა და პერსონაზე ბიუჯეტს;\n3) დათქმულ დროს მოგვაქვს და ვაწყობთ სუფრას სრული აკურატულობით.",
                informal:
                  "1) გვწერ თარიღს და სტუმრების რაოდენობას;\n2) ვარჩევთ შენს ბიუჯეტზე მორგებულ მენიუს;\n3) მოვდივართ დათქმულ დროს და ვშლით ლამაზ ფურშეტს."
              },
              ctas: {
                formal: "დასაჯავშნად მოგვწერეთ მესენჯერში — სიამოვნებით გაგიწევთ კონსულტაციას.",
                informal: "მოგვწერე მესენჯერში და ერთად დავგეგმოთ შენი ღონისძიება!"
              },
              en: {
                hooks: [
                  "Ordering catering is simpler than you think — just 3 easy steps 📋✨",
                  "How we take your event table from planning to effortless presentation 👇"
                ],
                body: "1) Share your date, location, and guest count;\n2) Choose your menu and per-person budget together;\n3) We deliver and style everything on time with full care.",
                cta: "Write to us in Messenger to book your date or request a consultation."
              },
              media: {
                format: "ინფორმაციული კარუსელი (4 სლაიდი) ან 15-წამიანი ვიდეო-გიდი",
                framing: "მარტივი კადრები: მენიუს შერჩევა → კერძების შეფუთვა → ადგილზე გაწყობა.",
                lighting: "სუფთა, მკაფიო განათება, რომ ტექსტი კადრზე ადვილად წასაკითხი იყოს.",
                shots:
                  "1) კერძების აწყობა ყუთებში;\n2) მიწოდების მომენტი;\n3) ფინალური გაწყობილი მაგიდა.",
                overlay: "ტექსტი კადრზე: „3 ნაბიჯი იდეალურ ფურშეტამდე“ • აუდიო: მშვიდი რიტმული მუსიკა."
              }
            }
          ]
        }
      ]
    }
  };

  /* -------------------------------------------------------------------------
   * Application State
   * ---------------------------------------------------------------------- */
  const state = {
    activeTab: "content",
    business: "pizzeria", // "pizzeria" | "catering"
    tone: "formal", // "formal" | "informal"
    content: {
      channel: "facebook", // "facebook" | "instagram" | "tiktok" | "plan"
      pillarId: "signature_pizza",
      topicId: "cheese_pull",
      variantSeed: 0,
      selectedProductName: "",
      includeGeneralInfo: true,
      bilingualPost: true
    },
    replies: {
      search: "",
      selectedProductName: "",
      selectedVariantIndex: 0,
      selectedTemplateIndex: 0
    },
    workbook: null // { fileName, uploadedAt, sheetsMeta, products, generalInfo, templates, warnings }
  };

  /* -------------------------------------------------------------------------
   * DOM References
   * ---------------------------------------------------------------------- */
  const dom = {};

  function cacheDom() {
    dom.excelFileInput = document.getElementById("excelFileInput");
    dom.clearStorageBtn = document.getElementById("clearStorageBtn");
    dom.fileStatusText = document.getElementById("fileStatusText");
    dom.uploadDateText = document.getElementById("uploadDateText");
    dom.staleDataWarning = document.getElementById("staleDataWarning");
    dom.validationAlertBox = document.getElementById("validationAlertBox");
    dom.validationSummaryTitle = document.getElementById("validationSummaryTitle");
    dom.toggleValidationDetailsBtn = document.getElementById("toggleValidationDetailsBtn");
    dom.validationDetailsList = document.getElementById("validationDetailsList");
    dom.actionFeedbackBanner = document.getElementById("actionFeedbackBanner");

    dom.tabContentStudio = document.getElementById("tabContentStudio");
    dom.tabQuickReplies = document.getElementById("tabQuickReplies");
    dom.panelContentStudio = document.getElementById("panelContentStudio");
    dom.panelQuickReplies = document.getElementById("panelQuickReplies");

    dom.bizBtnPizzeria = document.getElementById("bizBtnPizzeria");
    dom.bizBtnCatering = document.getElementById("bizBtnCatering");
    dom.businessContextHint = document.getElementById("businessContextHint");
    dom.toneBtnFormal = document.getElementById("toneBtnFormal");
    dom.toneBtnInformal = document.getElementById("toneBtnInformal");
    dom.toneContextHint = document.getElementById("toneContextHint");

    // Content Studio
    dom.contentStudioHeading = document.getElementById("contentStudioHeading");
    dom.contentStudioSubheading = document.getElementById("contentStudioSubheading");
    dom.channelSelectorGroup = document.getElementById("channelSelectorGroup");
    dom.principlesList = document.getElementById("principlesList");
    dom.channelRuleTip = document.getElementById("channelRuleTip");
    dom.pillarSelectorList = document.getElementById("pillarSelectorList");
    dom.topicSelect = document.getElementById("topicSelect");
    dom.topicAngleHint = document.getElementById("topicAngleHint");
    dom.contentProductSelect = document.getElementById("contentProductSelect");
    dom.includeGeneralInfoCheckbox = document.getElementById("includeGeneralInfoCheckbox");
    dom.bilingualPostCheckbox = document.getElementById("bilingualPostCheckbox");
    dom.contentExcelWarning = document.getElementById("contentExcelWarning");
    dom.regeneratePostBtn = document.getElementById("regeneratePostBtn");
    dom.postMetaSummary = document.getElementById("postMetaSummary");
    dom.generatedPostCopy = document.getElementById("generatedPostCopy");
    dom.copyPostBtn = document.getElementById("copyPostBtn");
    dom.postCopyFeedback = document.getElementById("postCopyFeedback");
    dom.mediaGuidanceGrid = document.getElementById("mediaGuidanceGrid");
    dom.copyMediaBtn = document.getElementById("copyMediaBtn");
    dom.mediaCopyFeedback = document.getElementById("mediaCopyFeedback");
    dom.weeklyPlanCard = document.getElementById("weeklyPlanCard");
    dom.weeklyPlanList = document.getElementById("weeklyPlanList");

    // Quick Replies
    dom.noExcelRepliesPrompt = document.getElementById("noExcelRepliesPrompt");
    dom.repliesFormFields = document.getElementById("repliesFormFields");
    dom.replySearchInput = document.getElementById("replySearchInput");
    dom.replyProductSelect = document.getElementById("replyProductSelect");
    dom.replyProductHint = document.getElementById("replyProductHint");
    dom.replyVariantSelect = document.getElementById("replyVariantSelect");
    dom.variantDetailsBox = document.getElementById("variantDetailsBox");
    dom.replyTemplateSelect = document.getElementById("replyTemplateSelect");
    dom.replyTemplateRequiredHint = document.getElementById("replyTemplateRequiredHint");
    dom.copyReplyBtn = document.getElementById("copyReplyBtn");
    dom.incompleteReplyWarning = document.getElementById("incompleteReplyWarning");
    dom.incompleteReplyTitle = document.getElementById("incompleteReplyTitle");
    dom.missingFieldsList = document.getElementById("missingFieldsList");
    dom.replyReadyBadge = document.getElementById("replyReadyBadge");
    dom.replyPreviewText = document.getElementById("replyPreviewText");
    dom.replyCopyFeedback = document.getElementById("replyCopyFeedback");
    dom.generalInfoPreviewList = document.getElementById("generalInfoPreviewList");
  }

  /* -------------------------------------------------------------------------
   * Helpers: Strings, Normalization, Business Matching, Clipboard
   * ---------------------------------------------------------------------- */
  function strTrim(val) {
    if (val === null || val === undefined) return "";
    return String(val).trim();
  }

  function normKey(val) {
    return strTrim(val).toLowerCase().replace(/\s+/g, " ");
  }

  function matchesBusiness(cellVal, targetBusiness) {
    const v = normKey(cellVal);
    if (!v || v === "ორივე" || v === "საერთო" || v === "ზოგადი" || v === "all") {
      return true;
    }
    const isPizzeria =
      v.includes("პიც") || v.includes("დოლჩე") || v.includes("pizz") || v.includes("dolce") || v.includes("კაფე") || v.includes("ბარ");
    const isCatering =
      v.includes("ქეითერ") || v.includes("ფურშე") || v.includes("ლა ფურშე") || v.includes("cater") || v.includes("fourch");

    if (targetBusiness === "pizzeria") {
      return isPizzeria || !isCatering;
    }
    return isCatering || !isPizzeria;
  }

  function isSoldOutValue(val) {
    const v = normKey(val);
    if (!v) return false;
    const markers = [
      "ამოწურულია",
      "ამოიწურა",
      "არ არის",
      "გაყიდულია",
      "დასრულებულია",
      "მიუწვდომელია",
      "sold out",
      "out of stock",
      "unavailable",
      "false",
      "არა",
      "0"
    ];
    return markers.some((m) => v === m || v.includes(m));
  }

  function formatPriceReadOnly(priceRaw) {
    const trimmed = strTrim(priceRaw);
    if (!trimmed) return "";
    if (trimmed.includes("ლარ") || trimmed.includes("₾")) {
      return trimmed;
    }
    return trimmed + " ლარი";
  }

  function formatGeorgianDate(timestampMs) {
    if (!timestampMs) return "—";
    try {
      const d = new Date(timestampMs);
      return d.toLocaleString("ka-GE", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch (_e) {
      return new Date(timestampMs).toISOString().slice(0, 16).replace("T", " ");
    }
  }

  async function copyTextToClipboard(text, feedbackEl, successMsg) {
    if (!text) return;
    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch (_err) {
      copied = false;
    }

    if (!copied) {
      const temp = document.createElement("textarea");
      temp.value = text;
      temp.setAttribute("readonly", "");
      temp.style.position = "fixed";
      temp.style.opacity = "0";
      document.body.appendChild(temp);
      temp.select();
      try {
        copied = document.execCommand("copy");
      } catch (_err2) {
        copied = false;
      }
      document.body.removeChild(temp);
    }

    if (feedbackEl) {
      feedbackEl.textContent = copied
        ? successMsg
        : "ავტომატური კოპირება ვერ მოხერხდა — გთხოვთ, მონიშნოთ ტექსტი და დააკოპიროთ ხელით.";
      feedbackEl.classList.remove("hidden");
      clearTimeout(feedbackEl._hideTimer);
      feedbackEl._hideTimer = setTimeout(() => {
        feedbackEl.classList.add("hidden");
      }, 3200);
    }
  }

  function showActionBanner(message) {
    dom.actionFeedbackBanner.textContent = message;
    dom.actionFeedbackBanner.classList.remove("hidden");
    clearTimeout(dom.actionFeedbackBanner._timer);
    dom.actionFeedbackBanner._timer = setTimeout(() => {
      dom.actionFeedbackBanner.classList.add("hidden");
    }, 4500);
  }

  /* -------------------------------------------------------------------------
   * Excel Workbook Parser & Read-Only Validator
   * ---------------------------------------------------------------------- */
  function sheetToMatrix(sheet) {
    if (!sheet) return [];
    const matrix = XLSX.utils.sheet_to_json(sheet, {
      header: 1,
      defval: "",
      raw: false
    });
    return matrix.filter((row) =>
      Array.isArray(row) && row.some((cell) => strTrim(cell) !== "")
    );
  }

  function findColumnHeader(headers, candidates) {
    for (const cand of candidates) {
      const exact = headers.find((h) => normKey(h) === normKey(cand));
      if (exact) return exact;
    }
    for (const cand of candidates) {
      const partial = headers.find((h) => normKey(h).includes(normKey(cand)));
      if (partial) return partial;
    }
    return null;
  }

  function identifySheets(workbook) {
    const warnings = [];
    const sheetNames = workbook.SheetNames || [];
    const matrices = {};
    sheetNames.forEach((name) => {
      matrices[name] = sheetToMatrix(workbook.Sheets[name]);
    });

    const used = new Set();

    function pickSheet(exactNames, nameKeywords, headerHints, labelForWarning) {
      // 1. Exact name match
      for (const name of sheetNames) {
        if (used.has(name)) continue;
        if (exactNames.some((ex) => normKey(name) === normKey(ex))) {
          used.add(name);
          return { name, matchedHow: "exact" };
        }
      }
      // 2. Partial sheet name match
      for (const name of sheetNames) {
        if (used.has(name)) continue;
        if (nameKeywords.some((kw) => normKey(name).includes(normKey(kw)))) {
          used.add(name);
          warnings.push(
            `${TEXTS.validationPrefix} ფურცელი „${name}“ გამოყენებულია როგორც „${labelForWarning}“.`
          );
          return { name, matchedHow: "partial" };
        }
      }
      // 3. Header signature match
      for (const name of sheetNames) {
        if (used.has(name)) continue;
        const mat = matrices[name];
        if (!mat || !mat.length) continue;
        const firstRowNorm = mat[0].map((c) => normKey(c));
        const hits = headerHints.filter((h) =>
          firstRowNorm.some((col) => col.includes(normKey(h)))
        );
        if (hits.length >= 2 || (headerHints.length === 1 && hits.length === 1)) {
          used.add(name);
          warnings.push(
            `${TEXTS.validationPrefix} ფურცელი „${name}“ სვეტების მიხედვით ამოცნობილია როგორც „${labelForWarning}“.`
          );
          return { name, matchedHow: "signature" };
        }
      }
      warnings.push(
        `${TEXTS.validationPrefix} ვერ მოიძებნა ფურცელი „${labelForWarning}“.`
      );
      return null;
    }

    const productsSheet = pickSheet(
      ["პროდუქტები"],
      ["პროდუქტ", "სერვის", "მენიუ", "product"],
      ["პროდუქტი", "ფასი"],
      "პროდუქტები"
    );

    const generalSheet = pickSheet(
      ["ზოგადი ინფორმაცია"],
      ["ზოგად", "ინფორმაცი", "general", "info"],
      ["ველი", "მნიშვნელობა"],
      "ზოგადი ინფორმაცია"
    );

    const templatesSheet = pickSheet(
      ["შაბლონები", "შაბლონებობით"],
      ["შაბლონ", "პასუხ", "template"],
      ["თქვენობით", "შენობით"],
      "შაბლონები"
    );

    return {
      matrices,
      mapping: { productsSheet, generalSheet, templatesSheet },
      warnings
    };
  }

  function extractPlaceholders(templateText) {
    const tokens = [];
    const broken = [];
    const text = String(templateText || "");
    let i = 0;

    while (i < text.length) {
      const ch = text[i];
      if (ch === "{") {
        const closeIdx = text.indexOf("}", i + 1);
        const nextOpenIdx = text.indexOf("{", i + 1);
        if (closeIdx === -1 || (nextOpenIdx !== -1 && nextOpenIdx < closeIdx)) {
          broken.push(text.slice(i, Math.min(text.length, i + 25)));
          i += 1;
          continue;
        }
        const inner = text.slice(i + 1, closeIdx).trim();
        if (!inner) {
          broken.push("{}");
        } else {
          tokens.push(inner);
        }
        i = closeIdx + 1;
      } else if (ch === "}") {
        broken.push(text.slice(Math.max(0, i - 10), i + 1));
        i += 1;
      } else {
        i += 1;
      }
    }

    return {
      tokens: Array.from(new Set(tokens)),
      broken
    };
  }

  function parseRequiredFieldsList(rawStr) {
    const s = strTrim(rawStr);
    if (!s) return [];
    return s
      .split(/[,;\n|]+/)
      .map((item) => item.replace(/^\{+|\}+$/g, "").trim())
      .filter(Boolean);
  }

  function parseAndValidateWorkbook(fileName, arrayBuffer) {
    if (typeof XLSX === "undefined") {
      throw new Error("ლოკალური Excel ბიბლიოთეკა (SheetJS) ვერ ჩაიტვირთა.");
    }

    const wb = XLSX.read(arrayBuffer, { type: "array" });
    const { matrices, mapping, warnings } = identifySheets(wb);

    const parsed = {
      fileName,
      uploadedAt: Date.now(),
      products: {
        headers: [],
        rows: [],
        columns: {}
      },
      generalInfo: {
        headers: [],
        rows: [],
        columns: {}
      },
      templates: {
        headers: [],
        rows: [],
        columns: {}
      },
      warnings: [...warnings]
    };

    /* --- 1. Parse პროდუქტები --- */
    if (mapping.productsSheet) {
      const mat = matrices[mapping.productsSheet.name] || [];
      if (mat.length < 2) {
        parsed.warnings.push(
          `${TEXTS.validationPrefix} ფურცელი „${mapping.productsSheet.name}“ ცარიელია ან არ შეიცავს მონაცემთა რიგებს.`
        );
      } else {
        const rawHeaders = mat[0].map((h) => strTrim(h));
        const headers = rawHeaders.filter(Boolean);
        parsed.products.headers = headers;

        const colProduct = findColumnHeader(headers, [
          "პროდუქტი",
          "პროდუქცია",
          "სერვისი",
          "მომსახურება",
          "დასახელება",
          "მოდელი"
        ]);
        const colCategory = findColumnHeader(headers, ["კატეგორია", "ჯგუფი"]);
        const colMaterial = findColumnHeader(headers, ["მასალა", "ინგრედიენტი", "მენიუ"]);
        const colSize = findColumnHeader(headers, ["ზომა", "პორცია", "რაოდენობა", "წონა"]);
        const colPrice = findColumnHeader(headers, ["ფასი", "ღირებულება", "ტარიფი"]);
        const colBusiness = findColumnHeader(headers, ["ბიზნესი", "მიმართულება", "ბრენდი", "ობიექტი"]);
        const colStatus = findColumnHeader(headers, [
          "სტატუსი",
          "მარაგი",
          "ხელმისაწვდომობა",
          "მდგომარეობა",
          "აქტიური"
        ]);

        parsed.products.columns = {
          product: colProduct,
          category: colCategory,
          material: colMaterial,
          size: colSize,
          price: colPrice,
          business: colBusiness,
          status: colStatus
        };

        if (!colProduct) {
          parsed.warnings.push(
            `${TEXTS.validationPrefix} ფურცელში „${mapping.productsSheet.name}“ ვერ მოიძებნა სვეტი „პროდუქტი“.`
          );
        }
        if (!colPrice) {
          parsed.warnings.push(
            `${TEXTS.validationPrefix} ფურცელში „${mapping.productsSheet.name}“ ვერ მოიძებნა სვეტი „ფასი“.`
          );
        }

        const seenSignatures = new Map();

        for (let r = 1; r < mat.length; r++) {
          const rawRow = mat[r];
          const fields = {};
          rawHeaders.forEach((h, idx) => {
            if (!h) return;
            fields[h] = rawRow[idx] !== undefined && rawRow[idx] !== null ? String(rawRow[idx]) : "";
          });

          const rowNumber = r + 1;
          const productName = colProduct ? strTrim(fields[colProduct]) : "";
          const priceVal = colPrice ? strTrim(fields[colPrice]) : "";
          const statusVal = colStatus ? strTrim(fields[colStatus]) : "";
          const isSoldOut = isSoldOutValue(statusVal);

          if (colProduct && !productName) {
            parsed.warnings.push(
              `${TEXTS.validationPrefix} ფურცელი „პროდუქტები“, რიგი ${rowNumber}: სვეტი „${colProduct}“ ცარიელია.`
            );
          }

          if (colPrice && !priceVal) {
            parsed.warnings.push(
              `${TEXTS.validationPrefix} ფურცელი „პროდუქტები“, რიგი ${rowNumber} (${productName || "უსახელო"}): ფასი ცარიელია.`
            );
          } else if (colPrice && priceVal && !/\d/.test(priceVal)) {
            parsed.warnings.push(
              `${TEXTS.validationPrefix} ფურცელი „პროდუქტები“, რიგი ${rowNumber} (${productName || "უსახელო"}): საეჭვო ფასი „${priceVal}“.`
            );
          }

          if (isSoldOut) {
            parsed.warnings.push(
              `${TEXTS.validationPrefix} ფურცელი „პროდუქტები“, რიგი ${rowNumber} (${productName || "უსახელო"}): ვარიანტი მონიშნულია როგორც ამოწურული/მიუწვდომელი („${statusVal}“).`
            );
          }

          const signature = headers.map((h) => normKey(fields[h])).join("|");
          if (signature.replace(/\|/g, "")) {
            if (seenSignatures.has(signature)) {
              parsed.warnings.push(
                `${TEXTS.validationPrefix} ფურცელი „პროდუქტები“: რიგი ${rowNumber} დუბლირებულია (ემთხვევა რიგს ${seenSignatures.get(signature)}).`
              );
            } else {
              seenSignatures.set(signature, rowNumber);
            }
          }

          parsed.products.rows.push({
            rowNumber,
            productName,
            businessRaw: colBusiness ? strTrim(fields[colBusiness]) : "",
            isSoldOut,
            fields
          });
        }
      }
    }

    /* --- 2. Parse ზოგადი ინფორმაცია --- */
    if (mapping.generalSheet) {
      const mat = matrices[mapping.generalSheet.name] || [];
      if (mat.length < 2) {
        parsed.warnings.push(
          `${TEXTS.validationPrefix} ფურცელი „${mapping.generalSheet.name}“ ცარიელია ან არ შეიცავს ჩანაწერებს.`
        );
      } else {
        const rawHeaders = mat[0].map((h) => strTrim(h));
        const headers = rawHeaders.filter(Boolean);
        parsed.generalInfo.headers = headers;

        const colKey = findColumnHeader(headers, ["ველი", "პარამეტრი", "დასახელება", "გასაღები"]);
        const colVal = findColumnHeader(headers, ["მნიშვნელობა", "ინფორმაცია", "ტექსტი", "პასუხი"]);
        const colBusiness = findColumnHeader(headers, ["ბიზნესი", "მიმართულება", "ბრენდი", "ობიექტი"]);

        parsed.generalInfo.columns = {
          key: colKey,
          value: colVal,
          business: colBusiness
        };

        if (!colKey || !colVal) {
          parsed.warnings.push(
            `${TEXTS.validationPrefix} ფურცელში „${mapping.generalSheet.name}“ აუცილებელია სვეტები „ველი“ და „მნიშვნელობა“.`
          );
        } else {
          const seenKeys = new Map();
          for (let r = 1; r < mat.length; r++) {
            const rawRow = mat[r];
            const fields = {};
            rawHeaders.forEach((h, idx) => {
              if (!h) return;
              fields[h] = rawRow[idx] !== undefined && rawRow[idx] !== null ? String(rawRow[idx]) : "";
            });
            const rowNumber = r + 1;
            const key = strTrim(fields[colKey]);
            const value = fields[colVal] !== undefined ? String(fields[colVal]) : "";
            const businessRaw = colBusiness ? strTrim(fields[colBusiness]) : "";

            if (!key && strTrim(value)) {
              parsed.warnings.push(
                `${TEXTS.validationPrefix} ფურცელი „ზოგადი ინფორმაცია“, რიგი ${rowNumber}: სვეტი „ველი“ ცარიელია.`
              );
              continue;
            }
            if (!key) continue;

            if (!strTrim(value)) {
              parsed.warnings.push(
                `${TEXTS.validationPrefix} ფურცელი „ზოგადი ინფორმაცია“, რიგი ${rowNumber}: ველის „${key}“ მნიშვნელობა ცარიელია.`
              );
            }

            const dupKey = `${normKey(businessRaw)}::${normKey(key)}`;
            if (seenKeys.has(dupKey)) {
              parsed.warnings.push(
                `${TEXTS.validationPrefix} ფურცელი „ზოგადი ინფორმაცია“: დუბლირებული ველი „${key}“ (რიგი ${rowNumber}).`
              );
            } else {
              seenKeys.set(dupKey, rowNumber);
            }

            parsed.generalInfo.rows.push({
              rowNumber,
              key,
              value,
              businessRaw
            });
          }
        }
      }
    }

    /* --- 3. Parse შაბლონები --- */
    const knownProductHeaders = new Set(parsed.products.headers.map((h) => normKey(h)));
    const knownGeneralKeys = new Set(parsed.generalInfo.rows.map((row) => normKey(row.key)));

    if (mapping.templatesSheet) {
      const mat = matrices[mapping.templatesSheet.name] || [];
      if (mat.length < 2) {
        parsed.warnings.push(
          `${TEXTS.validationPrefix} ფურცელი „${mapping.templatesSheet.name}“ ცარიელია ან არ შეიცავს შაბლონებს.`
        );
      } else {
        const rawHeaders = mat[0].map((h) => strTrim(h));
        const headers = rawHeaders.filter(Boolean);
        parsed.templates.headers = headers;

        const colFormal = findColumnHeader(headers, ["თქვენობით"]);
        const colInformal = findColumnHeader(headers, ["შენობით"]);
        const colRequired = findColumnHeader(headers, ["საჭირო ველები", "საჭირო"]);
        const colTitle = findColumnHeader(headers, [
          "შაბლონი",
          "კითხვა",
          "სათაური",
          "დასახელება",
          "თემა",
          "ტიპი",
          "კატეგორია"
        ]);
        const colBusiness = findColumnHeader(headers, ["ბიზნესი", "მიმართულება", "ბრენდი", "ობიექტი"]);

        parsed.templates.columns = {
          formal: colFormal,
          informal: colInformal,
          required: colRequired,
          title: colTitle,
          business: colBusiness
        };

        if (!colFormal && !colInformal) {
          parsed.warnings.push(
            `${TEXTS.validationPrefix} ფურცელში „${mapping.templatesSheet.name}“ ვერ მოიძებნა სვეტები „თქვენობით“ ან „შენობით“.`
          );
        }
        if (!colRequired) {
          parsed.warnings.push(
            `${TEXTS.validationPrefix} ფურცელში „${mapping.templatesSheet.name}“ ვერ მოიძებნა სვეტი „საჭირო ველები“.`
          );
        }

        for (let r = 1; r < mat.length; r++) {
          const rawRow = mat[r];
          const fields = {};
          rawHeaders.forEach((h, idx) => {
            if (!h) return;
            fields[h] = rawRow[idx] !== undefined && rawRow[idx] !== null ? String(rawRow[idx]) : "";
          });
          const rowNumber = r + 1;
          const formalText = colFormal ? fields[colFormal] || "" : "";
          const informalText = colInformal ? fields[colInformal] || "" : "";
          const requiredRaw = colRequired ? fields[colRequired] || "" : "";
          const businessRaw = colBusiness ? strTrim(fields[colBusiness]) : "";

          let title = colTitle ? strTrim(fields[colTitle]) : "";
          if (!title) {
            const previewSrc = strTrim(formalText || informalText);
            title = previewSrc
              ? `შაბლონი #${rowNumber}: ${previewSrc.slice(0, 42)}${previewSrc.length > 42 ? "..." : ""}`
              : `შაბლონი #${rowNumber}`;
          }

          if (colFormal && !strTrim(formalText)) {
            parsed.warnings.push(
              `${TEXTS.validationPrefix} შაბლონი „${title}“ (რიგი ${rowNumber}): „თქვენობით“ ტექსტი ცარიელია.`
            );
          }
          if (colInformal && !strTrim(informalText)) {
            parsed.warnings.push(
              `${TEXTS.validationPrefix} შაბლონი „${title}“ (რიგი ${rowNumber}): „შენობით“ ტექსტი ცარიელია.`
            );
          }

          const formalTokens = extractPlaceholders(formalText);
          const informalTokens = extractPlaceholders(informalText);
          const requiredFields = parseRequiredFieldsList(requiredRaw);

          if (formalTokens.broken.length || informalTokens.broken.length) {
            parsed.warnings.push(
              `${TEXTS.validationPrefix} შაბლონი „${title}“ (რიგი ${rowNumber}): დაზიანებული {ველის} ფრჩხილები.`
            );
          }

          const allReferenced = Array.from(
            new Set([...formalTokens.tokens, ...informalTokens.tokens, ...requiredFields])
          );
          allReferenced.forEach((token) => {
            const nk = normKey(token);
            if (nk === normKey("ყველა ვარიანტი")) return;
            if (!knownProductHeaders.has(nk) && !knownGeneralKeys.has(nk)) {
              parsed.warnings.push(
                `${TEXTS.validationPrefix} შაბლონი „${title}“ (რიგი ${rowNumber}): უცნობი ველი/placeholder „{${token}}“ (არ იძებნება პროდუქტებსა და ზოგად ინფორმაციაში).`
              );
            }
          });

          parsed.templates.rows.push({
            rowNumber,
            title,
            businessRaw,
            formalText,
            informalText,
            requiredFields
          });
        }
      }
    }

    return parsed;
  }

  /* -------------------------------------------------------------------------
   * Data Lookup Helpers (Read-Only)
   * ---------------------------------------------------------------------- */
  function getGeneralInfoMapForBusiness(business) {
    const map = {};
    if (!state.workbook || !state.workbook.generalInfo) return map;
    state.workbook.generalInfo.rows.forEach((row) => {
      if (matchesBusiness(row.businessRaw, business)) {
        map[normKey(row.key)] = {
          key: row.key,
          value: row.value
        };
      }
    });
    return map;
  }

  function getFilteredProductsForBusiness(business) {
    if (!state.workbook || !state.workbook.products) return [];
    return state.workbook.products.rows.filter((row) =>
      matchesBusiness(row.businessRaw, business)
    );
  }

  function getUniqueProductNames(business) {
    const rows = getFilteredProductsForBusiness(business);
    const seen = new Set();
    const names = [];
    rows.forEach((r) => {
      const name = r.productName || "(უსახელო პროდუქტი)";
      if (!seen.has(name)) {
        seen.add(name);
        names.push(name);
      }
    });
    return names;
  }

  function getVariantsForProduct(business, productName) {
    const rows = getFilteredProductsForBusiness(business);
    if (!productName) return [];
    return rows.filter((r) => (r.productName || "(უსახელო პროდუქტი)") === productName);
  }

  function getFilteredTemplatesForBusiness(business) {
    if (!state.workbook || !state.workbook.templates) return [];
    return state.workbook.templates.rows.filter((row) =>
      matchesBusiness(row.businessRaw, business)
    );
  }

  function formatVariantLabel(variantRow, cols) {
    const parts = [];
    if (cols.category && strTrim(variantRow.fields[cols.category])) {
      parts.push(strTrim(variantRow.fields[cols.category]));
    }
    if (cols.material && strTrim(variantRow.fields[cols.material])) {
      parts.push(strTrim(variantRow.fields[cols.material]));
    }
    if (cols.size && strTrim(variantRow.fields[cols.size])) {
      parts.push(strTrim(variantRow.fields[cols.size]));
    }
    if (!parts.length) {
      // Fallback to any non-empty attribute other than productName/price/business/status
      Object.entries(variantRow.fields).forEach(([k, v]) => {
        if (
          k !== cols.product &&
          k !== cols.price &&
          k !== cols.business &&
          k !== cols.status &&
          strTrim(v)
        ) {
          parts.push(`${k}: ${strTrim(v)}`);
        }
      });
    }
    const priceStr = cols.price ? formatPriceReadOnly(variantRow.fields[cols.price]) : "";
    const base = parts.length ? parts.join(" • ") : `ვარიანტი (რიგი ${variantRow.rowNumber})`;
    const priceSuffix = priceStr ? ` — ${priceStr}` : " — ფასი არ წერია";
    const soldOutSuffix = variantRow.isSoldOut ? " [ამოწურულია]" : "";
    return `${base}${priceSuffix}${soldOutSuffix}`;
  }

  function buildAllVariantsPlaceholder(business, productName) {
    const variants = getVariantsForProduct(business, productName);
    if (!variants.length) {
      return { text: "", missingReasons: ["ყველა ვარიანტი (პროდუქტის ვარიანტები ვერ მოიძებნა)"] };
    }
    const cols = state.workbook.products.columns;
    const available = variants.filter((v) => !v.isSoldOut);
    const missingReasons = [];

    if (!available.length) {
      missingReasons.push("ყველა ვარიანტი ამოწურულია (ალტერნატივას არ ვთავაზობთ)");
      return { text: "", missingReasons };
    }

    const lines = [];
    available.forEach((v) => {
      const priceVal = cols.price ? strTrim(v.fields[cols.price]) : "";
      if (cols.price && !priceVal) {
        missingReasons.push(`ფასი ცარიელია ვარიანტისთვის (რიგი ${v.rowNumber})`);
      }
      const attrs = [];
      if (cols.material && strTrim(v.fields[cols.material])) attrs.push(strTrim(v.fields[cols.material]));
      if (cols.size && strTrim(v.fields[cols.size])) attrs.push(strTrim(v.fields[cols.size]));
      if (!attrs.length && cols.category && strTrim(v.fields[cols.category])) {
        attrs.push(strTrim(v.fields[cols.category]));
      }
      const label = attrs.length ? attrs.join(", ") : `ვარიანტი #${v.rowNumber}`;
      const priceText = priceVal ? formatPriceReadOnly(priceVal) : "ფასი მითითებული არ არის";
      lines.push(`• ${label} — ${priceText}`);
    });

    return {
      text: lines.join("\n"),
      missingReasons
    };
  }

  /* -------------------------------------------------------------------------
   * Persistence (localStorage)
   * ---------------------------------------------------------------------- */
  function saveStateToStorage() {
    try {
      const payload = {
        business: state.business,
        tone: state.tone,
        activeTab: state.activeTab,
        content: state.content,
        replies: state.replies,
        workbook: state.workbook
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (_e) {
      showActionBanner(
        "გაფრთხილება: ბრაუზერის მეხსიერებაში შენახვა ვერ მოხერხდა (შესაძლოა ლიმიტი ამოიწურა)."
      );
    }
  }

  function loadStateFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved.business === "pizzeria" || saved.business === "catering") {
        state.business = saved.business;
      }
      if (saved.tone === "formal" || saved.tone === "informal") {
        state.tone = saved.tone;
      }
      if (saved.activeTab === "content" || saved.activeTab === "replies") {
        state.activeTab = saved.activeTab;
      }
      if (saved.content) {
        Object.assign(state.content, saved.content);
      }
      if (saved.replies) {
        Object.assign(state.replies, saved.replies);
      }
      if (saved.workbook) {
        state.workbook = saved.workbook;
      }
    } catch (_e) {
      // Corrupted storage ignored safely
    }
  }

  function clearStoredData() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_e) {
      // Ignore storage errors
    }
    state.workbook = null;
    state.content.selectedProductName = "";
    state.replies.search = "";
    state.replies.selectedProductName = "";
    state.replies.selectedVariantIndex = 0;
    state.replies.selectedTemplateIndex = 0;
    dom.excelFileInput.value = "";
    dom.replySearchInput.value = "";
    dom.validationDetailsList.classList.add("hidden");
    dom.toggleValidationDetailsBtn.setAttribute("aria-expanded", "false");
    dom.toggleValidationDetailsBtn.textContent = "დეტალების ნახვა";
    renderAll();
    showActionBanner("ბრაუზერში შენახული მონაცემები სრულად წაიშალა.");
  }

  /* -------------------------------------------------------------------------
   * Rendering: Header Status, Stale Warning, Validation Warnings
   * ---------------------------------------------------------------------- */
  function renderHeaderStatus() {
    if (!state.workbook) {
      dom.fileStatusText.textContent = "ფაილი ატვირთული არ არის";
      dom.uploadDateText.textContent = "ბოლო განახლება: —";
      dom.staleDataWarning.classList.add("hidden");
      dom.validationAlertBox.classList.add("hidden");
      return;
    }

    dom.fileStatusText.textContent = `📄 ${state.workbook.fileName}`;
    dom.uploadDateText.textContent = `ბოლო განახლება: ${formatGeorgianDate(state.workbook.uploadedAt)}`;

    // 30+ day staleness check
    const elapsedDays = (Date.now() - Number(state.workbook.uploadedAt || 0)) / MS_PER_DAY;
    if (elapsedDays >= STALE_DAYS_THRESHOLD) {
      dom.staleDataWarning.classList.remove("hidden");
    } else {
      dom.staleDataWarning.classList.add("hidden");
    }

    // Validation warnings
    const warnings = state.workbook.warnings || [];
    if (warnings.length > 0) {
      dom.validationSummaryTitle.textContent = `${TEXTS.validationPrefix} აღმოჩენილია ${warnings.length} საკითხი ატვირთულ ფაილში`;
      dom.validationDetailsList.innerHTML = "";
      warnings.forEach((w) => {
        const li = document.createElement("li");
        li.textContent = w;
        dom.validationDetailsList.appendChild(li);
      });
      dom.validationAlertBox.classList.remove("hidden");
    } else {
      dom.validationAlertBox.classList.add("hidden");
    }
  }

  /* -------------------------------------------------------------------------
   * Rendering: Tabs, Business & Tone Controls
   * ---------------------------------------------------------------------- */
  function renderNavigationAndContext() {
    const isContent = state.activeTab === "content";
    dom.tabContentStudio.classList.toggle("active", isContent);
    dom.tabContentStudio.setAttribute("aria-selected", String(isContent));
    dom.tabQuickReplies.classList.toggle("active", !isContent);
    dom.tabQuickReplies.setAttribute("aria-selected", String(!isContent));

    dom.panelContentStudio.classList.toggle("hidden", !isContent);
    dom.panelQuickReplies.classList.toggle("hidden", isContent);

    const isPizzeria = state.business === "pizzeria";
    dom.bizBtnPizzeria.classList.toggle("active", isPizzeria);
    dom.bizBtnCatering.classList.toggle("active", !isPizzeria);
    dom.businessContextHint.textContent = isPizzeria
      ? "პიცერია დოლჩე — პიცერია და კაფე-ბარი"
      : "ქეითერინგი / ლა ფურშე — ფურშეტები და ღონისძიებები";

    const isFormal = state.tone === "formal";
    dom.toneBtnFormal.classList.toggle("active", isFormal);
    dom.toneBtnInformal.classList.toggle("active", !isFormal);
    dom.toneContextHint.textContent = isFormal
      ? "თავაზიანი მიმართვა („თქვენ“, „გელით“)"
      : "მეგობრული მიმართვა („შენ“, „გამოგვიარე“)";
  }

  /* -------------------------------------------------------------------------
   * Rendering: Content Studio (Primary Focus)
   * ---------------------------------------------------------------------- */
  function ensureValidContentSelections() {
    const profile = CONTENT_PROFILES[state.business];
    let pillar = profile.pillars.find((p) => p.id === state.content.pillarId);
    if (!pillar) {
      pillar = profile.pillars[0];
      state.content.pillarId = pillar.id;
    }
    let topic = pillar.topics.find((t) => t.id === state.content.topicId);
    if (!topic) {
      topic = pillar.topics[0];
      state.content.topicId = topic.id;
    }
    return { profile, pillar, topic };
  }

  function buildExcelSnippetForPost(business, productName, includeGeneralInfo) {
    const missingNotes = [];
    const linesKa = [];
    const linesEn = [];

    if (state.workbook && productName) {
      const variants = getVariantsForProduct(business, productName);
      const cols = state.workbook.products.columns;
      const available = variants.filter((v) => !v.isSoldOut);

      if (!available.length) {
        missingNotes.push(`„${productName}“ — ხელმისაწვდომი ვარიანტები ვერ მოიძებნა (ან ამოწურულია).`);
      } else if (available.length === 1) {
        const v = available[0];
        const cat = cols.category ? strTrim(v.fields[cols.category]) : "";
        const mat = cols.material ? strTrim(v.fields[cols.material]) : "";
        const size = cols.size ? strTrim(v.fields[cols.size]) : "";
        const price = cols.price ? strTrim(v.fields[cols.price]) : "";
        const descParts = [cat, mat, size].filter(Boolean);
        let productLineKa = `⭐ ${productName}`;
        let productLineEn = `⭐ ${productName}`;
        if (descParts.length) {
          productLineKa += ` (${descParts.join(", ")})`;
          productLineEn += ` (${descParts.join(", ")})`;
        }
        if (price) {
          productLineKa += ` — ${formatPriceReadOnly(price)}`;
          productLineEn += ` — ${strTrim(price).includes("GEL") || strTrim(price).includes("₾") ? strTrim(price) : strTrim(price) + " GEL"}`;
        } else {
          missingNotes.push(`პროდუქტისთვის „${productName}“ Excel-ში ფასი ცარიელია.`);
        }
        linesKa.push(productLineKa);
        linesEn.push(productLineEn);
      } else {
        const summary = buildAllVariantsPlaceholder(business, productName);
        linesKa.push(`⭐ ${productName}:`);
        linesEn.push(`⭐ ${productName}:`);
        if (summary.text) {
          linesKa.push(summary.text);
          linesEn.push(summary.text);
        }
        if (summary.missingReasons.length) {
          missingNotes.push(...summary.missingReasons);
        }
      }
    }

    if (state.workbook && includeGeneralInfo) {
      const infoMap = getGeneralInfoMapForBusiness(business);
      const wantedKa = [
        { match: ["მისამართი", "ლოკაცია"], icon: "📍" },
        { match: ["რუკის ბმული", "რუკა"], icon: "🗺️" },
        { match: ["სამუშაო საათები", "საათები"], icon: "🕒" },
        { match: ["მენიუს ბმული", "მენიუ"], icon: "📋" },
        { match: ["ტელეფონი", "ნომერი", "კონტაქტი"], icon: "📞" }
      ];
      const wantedEn = [
        { match: ["address", "location", "მისამართი"], label: "Address", icon: "📍" },
        { match: ["map link", "map", "რუკის ბმული"], label: "Map", icon: "🗺️" },
        { match: ["opening hours", "working hours", "hours", "სამუშაო საათები"], label: "Opening hours", icon: "🕒" },
        { match: ["menu link", "menu", "მენიუს ბმული"], label: "Menu", icon: "📋" },
        { match: ["phone", "contact", "ტელეფონი"], label: "Phone", icon: "📞" }
      ];

      const addedKa = [];
      wantedKa.forEach((item) => {
        for (const k of item.match) {
          const entry = infoMap[normKey(k)];
          if (entry) {
            if (strTrim(entry.value)) {
              addedKa.push(`${item.icon} ${entry.key}: ${strTrim(entry.value)}`);
            } else {
              missingNotes.push(`ზოგადი ინფორმაციის ველი „${entry.key}“ ცარიელია.`);
            }
            break;
          }
        }
      });

      const addedEn = [];
      wantedEn.forEach((item) => {
        for (const k of item.match) {
          const entry = infoMap[normKey(k)];
          if (entry && strTrim(entry.value)) {
            addedEn.push(`${item.icon} ${item.label}: ${strTrim(entry.value)}`);
            break;
          }
        }
      });

      if (addedKa.length) linesKa.push(addedKa.join("\n"));
      if (addedEn.length) linesEn.push(addedEn.join("\n"));
    }

    return {
      ka: linesKa.join("\n\n"),
      en: linesEn.join("\n\n"),
      missingNotes
    };
  }

  function generateChannelPostCopy(profile, pillar, topic) {
    const channel = state.content.channel;
    const tone = state.tone;
    const bilingual = Boolean(state.content.bilingualPost);
    const hooks = topic.hooks[tone] || topic.hooks.formal;
    const hook = hooks[state.content.variantSeed % hooks.length];
    const body = topic.bodies[tone] || topic.bodies.formal;
    const cta = topic.ctas[tone] || topic.ctas.formal;

    const enData = topic.en || { hooks: [], body: "", cta: "" };
    const hookEn = enData.hooks && enData.hooks.length
      ? enData.hooks[state.content.variantSeed % enData.hooks.length]
      : "";
    const bodyEn = enData.body || "";
    const ctaEn = enData.cta || "";

    const excelBlock = buildExcelSnippetForPost(
      state.business,
      state.content.selectedProductName,
      state.content.includeGeneralInfo
    );

    const hashtagsKa =
      state.business === "pizzeria"
        ? "#პიცერიადოლჩე #დოლჩე #პიცა #კაფებარი #ქუთაისი"
        : "#ლაფურშე #ქეითერინგი #ფურშეტი #ივენთი #კორპორატიული";

    const hashtagsEn =
      state.business === "pizzeria"
        ? "#DolcePizzeria #Kutaisi #Pizza #CafeBar"
        : "#LaFourchette #Catering #Buffet #Events";

    let text = "";

    if (channel === "facebook") {
      text = `${hook}\n\n${body}`;
      if (excelBlock.ka) text += `\n\n${excelBlock.ka}`;
      text += `\n\n👉 ${cta}`;
      if (bilingual && hookEn) {
        text += `\n\n—\n\n${hookEn}\n\n${bodyEn}`;
        if (excelBlock.en) text += `\n\n${excelBlock.en}`;
        text += `\n\n👉 ${ctaEn}`;
      }
    } else if (channel === "instagram") {
      text = `${hook}\n\n${body}`;
      if (excelBlock.ka) text += `\n\n${excelBlock.ka}`;
      text += `\n\n📩 ${cta}`;
      if (bilingual && hookEn) {
        text += `\n\n—\n\n${hookEn}\n\n${bodyEn}`;
        if (excelBlock.en) text += `\n\n${excelBlock.en}`;
        text += `\n\n📩 ${ctaEn}\n\n${hashtagsKa} ${hashtagsEn}`;
      } else {
        text += `\n\n${hashtagsKa}`;
      }
    } else if (channel === "tiktok") {
      text =
        `🎬 ვიდეო-სცენარი (TikTok / Reels):\n` +
        `• 0–3 წმ (ეკრანზე): ${hook.replace(/[🍕🔥✨🌾☕💛🌿🍹👇🥂📸💼🎂🎉📋]/g, "").trim()}\n` +
        (bilingual && hookEn ? `• EN Overlay: ${hookEn.replace(/[🍕🔥✨🌾☕💛🌿🍹👇🥂📸💼🎂🎉📋]/g, "").trim()}\n` : "") +
        `• კადრები: ${topic.media.shots.replace(/\n/g, " ")}\n` +
        `• ხმოვანი/სუბტიტრის ტექსტი: „${body}“\n\n` +
        `📝 პოსტის აღწერა (Caption):\n${hook}\n${excelBlock.ka ? excelBlock.ka + "\n" : ""}${cta}` +
        (bilingual && hookEn
          ? `\n\n${hookEn}\n${excelBlock.en ? excelBlock.en + "\n" : ""}${ctaEn}\n${hashtagsKa} ${hashtagsEn}`
          : `\n${hashtagsKa}`);
    } else {
      text =
        `📌 კონტენტ-ბრიფი — ${profile.businessLabel}\n` +
        `სვეტი: ${pillar.title}\n` +
        `თემა: ${topic.title}\n` +
        `მიზანი: ${topic.angle}\n\n` +
        `--- მზა ტექსტის ვარიანტი ---\n` +
        `${hook}\n\n${body}` +
        (excelBlock.ka ? `\n\n${excelBlock.ka}` : "") +
        `\n\n👉 ${cta}` +
        (bilingual && hookEn
          ? `\n\n—\n\n${hookEn}\n\n${bodyEn}${excelBlock.en ? `\n\n${excelBlock.en}` : ""}\n\n👉 ${ctaEn}`
          : "");
    }

    return {
      text,
      missingNotes: excelBlock.missingNotes
    };
  }

  function renderContentStudio() {
    const { profile, pillar, topic } = ensureValidContentSelections();

    dom.contentStudioHeading.textContent = `კონტენტის გეგმა და პოსტები — ${profile.businessLabel}`;
    dom.contentStudioSubheading.textContent = profile.subtitle;

    // Channel chips
    dom.channelSelectorGroup.querySelectorAll(".chip-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.channel === state.content.channel);
    });

    // Core Principles
    dom.principlesList.innerHTML = "";
    profile.principles.forEach((p) => {
      const li = document.createElement("li");
      li.textContent = p;
      dom.principlesList.appendChild(li);
    });
    dom.channelRuleTip.textContent = `💡 არხის რჩევა: ${profile.channelRules[state.content.channel]}`;

    // Pillars
    dom.pillarSelectorList.innerHTML = "";
    profile.pillars.forEach((pil) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `pillar-card-btn${pil.id === pillar.id ? " active" : ""}`;
      btn.innerHTML = `<span class="pillar-title">${pil.title}</span><span class="pillar-desc">${pil.desc}</span>`;
      btn.addEventListener("click", () => {
        state.content.pillarId = pil.id;
        state.content.topicId = pil.topics[0].id;
        saveStateToStorage();
        renderContentStudio();
      });
      dom.pillarSelectorList.appendChild(btn);
    });

    // Topics dropdown
    dom.topicSelect.innerHTML = "";
    pillar.topics.forEach((t) => {
      const opt = document.createElement("option");
      opt.value = t.id;
      opt.textContent = t.title;
      dom.topicSelect.appendChild(opt);
    });
    dom.topicSelect.value = topic.id;
    dom.topicAngleHint.textContent = `🎯 კუთხე: ${topic.angle}`;

    // Excel Product selector in Content Studio
    const productNames = getUniqueProductNames(state.business);
    dom.contentProductSelect.innerHTML = `<option value="">— პროდუქტის გარეშე (ზოგადი პოსტი) —</option>`;
    productNames.forEach((name) => {
      const opt = document.createElement("option");
      opt.value = name;
      opt.textContent = name;
      dom.contentProductSelect.appendChild(opt);
    });
    if (productNames.includes(state.content.selectedProductName)) {
      dom.contentProductSelect.value = state.content.selectedProductName;
    } else {
      state.content.selectedProductName = "";
      dom.contentProductSelect.value = "";
    }
    dom.contentProductSelect.disabled = !state.workbook || productNames.length === 0;
    dom.includeGeneralInfoCheckbox.checked = state.content.includeGeneralInfo;
    dom.bilingualPostCheckbox.checked = Boolean(state.content.bilingualPost);

    // Generate Copy
    const { text, missingNotes } = generateChannelPostCopy(profile, pillar, topic);
    const channelNames = {
      facebook: "Facebook",
      instagram: "Instagram",
      tiktok: "TikTok",
      plan: "ზოგადი პოსტ-გეგმა"
    };
    dom.postMetaSummary.textContent = `${profile.businessLabel} • ${channelNames[state.content.channel]} • ${state.tone === "formal" ? "თქვენობით" : "შენობით"}`;
    dom.generatedPostCopy.value = text;

    if (missingNotes.length > 0) {
      dom.contentExcelWarning.textContent = `⚠️ ${missingNotes.join(" ")}`;
      dom.contentExcelWarning.classList.remove("hidden");
    } else {
      dom.contentExcelWarning.classList.add("hidden");
    }

    // Media Guidance
    const media = topic.media;
    const mediaCards = [
      { label: "📷 რეკომენდებული ფორმატი", value: media.format },
      { label: "📐 კადრირება და რაკურსი", value: media.framing },
      { label: "💡 განათება და განწყობა", value: media.lighting },
      { label: "🎙️ ტექსტი კადრზე და აუდიო", value: media.overlay },
      { label: "🎬 კონკრეტული კადრები / სცენები", value: media.shots, full: true }
    ];
    dom.mediaGuidanceGrid.innerHTML = "";
    mediaCards.forEach((m) => {
      const div = document.createElement("div");
      div.className = `media-item${m.full ? " media-item-full" : ""}`;
      div.innerHTML = `<span class="media-item-label">${m.label}</span><div class="media-item-value"></div>`;
      div.querySelector(".media-item-value").textContent = m.value;
      dom.mediaGuidanceGrid.appendChild(div);
    });

    // Weekly Plan Card visibility
    if (state.content.channel === "plan") {
      dom.weeklyPlanList.innerHTML = "";
      profile.weeklyPlan.forEach((item) => {
        const row = document.createElement("div");
        row.className = "weekly-plan-row";
        row.innerHTML = `<span class="weekly-plan-day"></span><span class="weekly-plan-text"></span>`;
        row.querySelector(".weekly-plan-day").textContent = item.day;
        row.querySelector(".weekly-plan-text").textContent = item.text;
        dom.weeklyPlanList.appendChild(row);
      });
      dom.weeklyPlanCard.classList.remove("hidden");
    } else {
      dom.weeklyPlanCard.classList.add("hidden");
    }
  }

  /* -------------------------------------------------------------------------
   * Rendering: Quick Messenger Replies
   * ---------------------------------------------------------------------- */
  function renderGeneralInfoDrawer() {
    if (!state.workbook || !state.workbook.generalInfo.rows.length) {
      dom.generalInfoPreviewList.innerHTML = `<p class="muted-text">ზოგადი ინფორმაციის ფურცელი არ არის ჩატვირთული.</p>`;
      return;
    }

    const filteredRows = state.workbook.generalInfo.rows.filter((r) =>
      matchesBusiness(r.businessRaw, state.business)
    );

    if (!filteredRows.length) {
      dom.generalInfoPreviewList.innerHTML = `<p class="muted-text">ამ ბიზნესისთვის ჩანაწერები ვერ მოიძებნა.</p>`;
      return;
    }

    const table = document.createElement("table");
    table.className = "info-table";
    const tbody = document.createElement("tbody");
    filteredRows.forEach((r) => {
      const tr = document.createElement("tr");
      const th = document.createElement("th");
      th.textContent = r.key;
      const td = document.createElement("td");
      td.textContent = strTrim(r.value) ? r.value : "⚠️ ცარიელია";
      tr.appendChild(th);
      tr.appendChild(td);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    dom.generalInfoPreviewList.innerHTML = "";
    dom.generalInfoPreviewList.appendChild(table);
  }

  function renderQuickReplies() {
    renderGeneralInfoDrawer();

    if (!state.workbook) {
      dom.noExcelRepliesPrompt.classList.remove("hidden");
      dom.repliesFormFields.classList.add("hidden");
      dom.incompleteReplyWarning.classList.add("hidden");
      dom.replyReadyBadge.classList.add("hidden");
      dom.replyPreviewText.value = "";
      dom.copyReplyBtn.disabled = true;
      return;
    }

    dom.noExcelRepliesPrompt.classList.add("hidden");
    dom.repliesFormFields.classList.remove("hidden");

    const query = normKey(state.replies.search);

    // 1. Product list
    const allProductNames = getUniqueProductNames(state.business);
    const filteredProductNames = query
      ? allProductNames.filter((n) => normKey(n).includes(query))
      : allProductNames;

    dom.replyProductSelect.innerHTML = "";
    if (!allProductNames.length) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "— პროდუქტები არ მოიძებნა —";
      dom.replyProductSelect.appendChild(opt);
      state.replies.selectedProductName = "";
    } else {
      const listToShow = filteredProductNames.length ? filteredProductNames : allProductNames;
      listToShow.forEach((name) => {
        const opt = document.createElement("option");
        opt.value = name;
        opt.textContent = name;
        dom.replyProductSelect.appendChild(opt);
      });
      if (!listToShow.includes(state.replies.selectedProductName)) {
        state.replies.selectedProductName = listToShow[0];
        state.replies.selectedVariantIndex = 0;
      }
      dom.replyProductSelect.value = state.replies.selectedProductName;
    }
    dom.replyProductHint.textContent =
      query && !filteredProductNames.length && allProductNames.length
        ? "ძიებით პროდუქტი ვერ მოიძებნა — ნაჩვენებია სრული სია."
        : "";

    // 2. Variants for selected product
    const variants = getVariantsForProduct(state.business, state.replies.selectedProductName);
    const prodCols = state.workbook.products.columns;
    dom.replyVariantSelect.innerHTML = "";
    let selectedVariant = null;

    if (!variants.length) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "— ვარიანტი არ არის —";
      dom.replyVariantSelect.appendChild(opt);
      dom.variantDetailsBox.classList.add("hidden");
      state.replies.selectedVariantIndex = 0;
    } else {
      variants.forEach((v, idx) => {
        const opt = document.createElement("option");
        opt.value = String(idx);
        opt.textContent = formatVariantLabel(v, prodCols);
        dom.replyVariantSelect.appendChild(opt);
      });
      if (state.replies.selectedVariantIndex >= variants.length) {
        state.replies.selectedVariantIndex = 0;
      }
      dom.replyVariantSelect.value = String(state.replies.selectedVariantIndex);
      selectedVariant = variants[state.replies.selectedVariantIndex];

      dom.variantDetailsBox.classList.remove("hidden");
      if (selectedVariant.isSoldOut) {
        dom.variantDetailsBox.className = "variant-details-box sold-out";
        dom.variantDetailsBox.textContent =
          "⛔ ეს ვარიანტი Excel-ში მონიშნულია როგორც ამოწურული. ალტერნატივები ავტომატურად არ იქმნება.";
      } else {
        dom.variantDetailsBox.className = "variant-details-box";
        const detailParts = Object.entries(selectedVariant.fields)
          .filter(([_k, val]) => strTrim(val) !== "")
          .map(([k, val]) => `${k}: ${val}`);
        dom.variantDetailsBox.textContent = detailParts.join(" | ");
      }
    }

    // 3. Templates
    const allTemplates = getFilteredTemplatesForBusiness(state.business);
    const filteredTemplates = query
      ? allTemplates.filter(
          (t) =>
            normKey(t.title).includes(query) ||
            normKey(t.formalText).includes(query) ||
            normKey(t.informalText).includes(query)
        )
      : allTemplates;

    const templatesToShow = filteredTemplates.length ? filteredTemplates : allTemplates;
    dom.replyTemplateSelect.innerHTML = "";
    let selectedTemplate = null;

    if (!templatesToShow.length) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "— შაბლონები არ მოიძებნა —";
      dom.replyTemplateSelect.appendChild(opt);
      dom.replyTemplateRequiredHint.textContent = "";
    } else {
      templatesToShow.forEach((tpl, idx) => {
        const opt = document.createElement("option");
        opt.value = String(idx);
        opt.textContent = tpl.title;
        dom.replyTemplateSelect.appendChild(opt);
      });
      if (state.replies.selectedTemplateIndex >= templatesToShow.length) {
        state.replies.selectedTemplateIndex = 0;
      }
      dom.replyTemplateSelect.value = String(state.replies.selectedTemplateIndex);
      selectedTemplate = templatesToShow[state.replies.selectedTemplateIndex];
      dom.replyTemplateRequiredHint.textContent = selectedTemplate.requiredFields.length
        ? `საჭირო ველები: ${selectedTemplate.requiredFields.join(", ")}`
        : "საჭირო ველები განისაზღვრება შაბლონის {ველების} მიხედვით";
    }

    // 4. Evaluate & Render Template
    evaluateAndDisplayReply(selectedTemplate, selectedVariant);
  }

  function evaluateAndDisplayReply(template, variant) {
    if (!template) {
      dom.replyPreviewText.value = "";
      dom.incompleteReplyWarning.classList.remove("hidden");
      dom.missingFieldsList.innerHTML = "<li>შაბლონი არ არის არჩეული ან Excel-ში ვერ მოიძებნა.</li>";
      dom.replyReadyBadge.classList.add("hidden");
      dom.copyReplyBtn.disabled = true;
      return;
    }

    const rawTemplate =
      state.tone === "formal" ? template.formalText : template.informalText;
    const toneLabel = state.tone === "formal" ? "თქვენობით" : "შენობით";

    const missingReasons = [];

    if (!strTrim(rawTemplate)) {
      missingReasons.push(`შაბლონის სვეტი „${toneLabel}“ ცარიელია`);
      dom.replyPreviewText.value = "";
      dom.incompleteReplyTitle.textContent = TEXTS.incompleteReply;
      dom.missingFieldsList.innerHTML = missingReasons.map((r) => `<li>${r}</li>`).join("");
      dom.incompleteReplyWarning.classList.remove("hidden");
      dom.replyReadyBadge.classList.add("hidden");
      dom.copyReplyBtn.disabled = true;
      return;
    }

    const { tokens, broken } = extractPlaceholders(rawTemplate);
    if (broken.length) {
      missingReasons.push(`დაზიანებული placeholder ფრჩხილები: ${broken.join(", ")}`);
    }

    const generalMap = getGeneralInfoMapForBusiness(state.business);
    const variantFieldsNorm = {};
    if (variant && variant.fields) {
      Object.entries(variant.fields).forEach(([k, v]) => {
        variantFieldsNorm[normKey(k)] = v;
      });
    }

    const requiredSet = Array.from(
      new Set([...(template.requiredFields || []), ...tokens])
    );

    const resolvedValues = {};
    let usesProductSpecificField = false;

    requiredSet.forEach((fieldName) => {
      const nk = normKey(fieldName);

      if (nk === normKey("ყველა ვარიანტი")) {
        usesProductSpecificField = true;
        if (!state.replies.selectedProductName) {
          missingReasons.push("პროდუქტი არჩეული არ არის ({ყველა ვარიანტი})");
          return;
        }
        const built = buildAllVariantsPlaceholder(
          state.business,
          state.replies.selectedProductName
        );
        if (built.missingReasons.length) {
          missingReasons.push(...built.missingReasons);
        }
        if (strTrim(built.text)) {
          resolvedValues[nk] = built.text;
        }
        return;
      }

      // Check variant row first, then general info
      const hasInVariant = Object.prototype.hasOwnProperty.call(variantFieldsNorm, nk);
      const variantVal = hasInVariant ? variantFieldsNorm[nk] : "";
      const generalEntry = generalMap[nk];
      const generalVal = generalEntry ? generalEntry.value : "";

      if (hasInVariant) {
        usesProductSpecificField = true;
        if (!strTrim(variantVal)) {
          missingReasons.push(`„${fieldName}“ (ცარიელია პროდუქტების ცხრილში)`);
        } else {
          resolvedValues[nk] = String(variantVal);
        }
      } else if (generalEntry) {
        if (!strTrim(generalVal)) {
          missingReasons.push(`„${fieldName}“ (ცარიელია ზოგად ინფორმაციაში)`);
        } else {
          resolvedValues[nk] = String(generalVal);
        }
      } else {
        missingReasons.push(`„${fieldName}“ (ველი ვერ მოიძებნა Excel-ში)`);
      }
    });

    if (variant && variant.isSoldOut && usesProductSpecificField) {
      const hasOnlyAllVariants =
        tokens.length === 1 && normKey(tokens[0]) === normKey("ყველა ვარიანტი");
      if (!hasOnlyAllVariants) {
        missingReasons.push(
          "არჩეული ვარიანტი მონიშნულია როგორც ამოწურული (ალტერნატივას არ ვთავაზობთ)"
        );
      }
    }

    // Populate template without altering underlying data
    const rendered = String(rawTemplate).replace(/\{([^{}]+)\}/g, (fullMatch, keyRaw) => {
      const nk = normKey(keyRaw);
      if (Object.prototype.hasOwnProperty.call(resolvedValues, nk)) {
        return resolvedValues[nk];
      }
      return fullMatch;
    });

    dom.replyPreviewText.value = rendered;

    const uniqueMissing = Array.from(new Set(missingReasons));
    if (uniqueMissing.length > 0) {
      dom.incompleteReplyTitle.textContent = TEXTS.incompleteReply;
      dom.missingFieldsList.innerHTML = "";
      uniqueMissing.forEach((reason) => {
        const li = document.createElement("li");
        li.textContent = reason;
        dom.missingFieldsList.appendChild(li);
      });
      dom.incompleteReplyWarning.classList.remove("hidden");
      dom.replyReadyBadge.classList.add("hidden");
      dom.copyReplyBtn.disabled = true;
    } else {
      dom.incompleteReplyWarning.classList.add("hidden");
      dom.replyReadyBadge.classList.remove("hidden");
      dom.copyReplyBtn.disabled = false;
    }
  }

  function renderAll() {
    renderHeaderStatus();
    renderNavigationAndContext();
    renderContentStudio();
    renderQuickReplies();
  }

  /* -------------------------------------------------------------------------
   * Event Listeners
   * ---------------------------------------------------------------------- */
  function bindEvents() {
    // Tabs
    [dom.tabContentStudio, dom.tabQuickReplies].forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => {
        state.activeTab = tabBtn.dataset.tab;
        saveStateToStorage();
        renderNavigationAndContext();
      });
    });

    // Business switcher
    dom.bizBtnPizzeria.addEventListener("click", () => {
      state.business = "pizzeria";
      state.content.selectedProductName = "";
      state.replies.selectedProductName = "";
      state.replies.selectedVariantIndex = 0;
      state.replies.selectedTemplateIndex = 0;
      saveStateToStorage();
      renderAll();
    });

    dom.bizBtnCatering.addEventListener("click", () => {
      state.business = "catering";
      state.content.selectedProductName = "";
      state.replies.selectedProductName = "";
      state.replies.selectedVariantIndex = 0;
      state.replies.selectedTemplateIndex = 0;
      saveStateToStorage();
      renderAll();
    });

    // Tone switcher
    dom.toneBtnFormal.addEventListener("click", () => {
      state.tone = "formal";
      saveStateToStorage();
      renderAll();
    });

    dom.toneBtnInformal.addEventListener("click", () => {
      state.tone = "informal";
      saveStateToStorage();
      renderAll();
    });

    // Validation details toggle
    dom.toggleValidationDetailsBtn.addEventListener("click", () => {
      const isHidden = dom.validationDetailsList.classList.toggle("hidden");
      dom.toggleValidationDetailsBtn.setAttribute("aria-expanded", String(!isHidden));
      dom.toggleValidationDetailsBtn.textContent = isHidden
        ? "დეტალების ნახვა"
        : "დეტალების დამალვა";
    });

    // Excel File Upload
    dom.excelFileInput.addEventListener("change", (event) => {
      const file = event.target.files && event.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const parsed = parseAndValidateWorkbook(file.name, e.target.result);
          state.workbook = parsed;
          state.replies.selectedProductName = "";
          state.replies.selectedVariantIndex = 0;
          state.replies.selectedTemplateIndex = 0;
          state.content.selectedProductName = "";
          saveStateToStorage();
          renderAll();
          showActionBanner(`ფაილი „${file.name}“ წარმატებით ჩაიტვირთა და შეინახა ბრაუზერში.`);
        } catch (err) {
          showActionBanner(
            `შეცდომა Excel ფაილის წაკითხვისას: ${err && err.message ? err.message : "შეამოწმეთ ფაილის ფორმატი."}`
          );
        }
      };
      reader.onerror = () => {
        showActionBanner("შეცდომა ფაილის გახსნისას. სცადეთ თავიდან.");
      };
      reader.readAsArrayBuffer(file);
    });

    // Clear stored data immediately
    dom.clearStorageBtn.addEventListener("click", clearStoredData);

    // Content Studio controls
    dom.channelSelectorGroup.querySelectorAll(".chip-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.content.channel = btn.dataset.channel;
        saveStateToStorage();
        renderContentStudio();
      });
    });

    dom.topicSelect.addEventListener("change", () => {
      state.content.topicId = dom.topicSelect.value;
      saveStateToStorage();
      renderContentStudio();
    });

    dom.contentProductSelect.addEventListener("change", () => {
      state.content.selectedProductName = dom.contentProductSelect.value;
      saveStateToStorage();
      renderContentStudio();
    });

    dom.includeGeneralInfoCheckbox.addEventListener("change", () => {
      state.content.includeGeneralInfo = dom.includeGeneralInfoCheckbox.checked;
      saveStateToStorage();
      renderContentStudio();
    });

    dom.bilingualPostCheckbox.addEventListener("change", () => {
      state.content.bilingualPost = dom.bilingualPostCheckbox.checked;
      saveStateToStorage();
      renderContentStudio();
    });

    dom.regeneratePostBtn.addEventListener("click", () => {
      state.content.variantSeed = (state.content.variantSeed || 0) + 1;
      saveStateToStorage();
      renderContentStudio();
    });

    dom.copyPostBtn.addEventListener("click", () => {
      copyTextToClipboard(
        dom.generatedPostCopy.value,
        dom.postCopyFeedback,
        "✅ პოსტის ტექსტი დაკოპირდა!"
      );
    });

    dom.copyMediaBtn.addEventListener("click", () => {
      const { topic } = ensureValidContentSelections();
      const media = topic.media;
      const summary =
        `მედია რჩევები — ${topic.title}\n` +
        `• ფორმატი: ${media.format}\n` +
        `• კადრირება: ${media.framing}\n` +
        `• განათება/განწყობა: ${media.lighting}\n` +
        `• კადრები:\n${media.shots}\n` +
        `• ტექსტი/აუდიო: ${media.overlay}`;
      copyTextToClipboard(
        summary,
        dom.mediaCopyFeedback,
        "✅ მედია და გადაღების რჩევები დაკოპირდა!"
      );
    });

    // Quick Replies controls
    dom.replySearchInput.addEventListener("input", () => {
      state.replies.search = dom.replySearchInput.value;
      state.replies.selectedVariantIndex = 0;
      state.replies.selectedTemplateIndex = 0;
      renderQuickReplies();
    });

    dom.replyProductSelect.addEventListener("change", () => {
      state.replies.selectedProductName = dom.replyProductSelect.value;
      state.replies.selectedVariantIndex = 0;
      saveStateToStorage();
      renderQuickReplies();
    });

    dom.replyVariantSelect.addEventListener("change", () => {
      state.replies.selectedVariantIndex = Number(dom.replyVariantSelect.value || 0);
      saveStateToStorage();
      renderQuickReplies();
    });

    dom.replyTemplateSelect.addEventListener("change", () => {
      state.replies.selectedTemplateIndex = Number(dom.replyTemplateSelect.value || 0);
      saveStateToStorage();
      renderQuickReplies();
    });

    dom.copyReplyBtn.addEventListener("click", () => {
      if (dom.copyReplyBtn.disabled) return;
      copyTextToClipboard(
        dom.replyPreviewText.value,
        dom.replyCopyFeedback,
        "✅ პასუხი დაკოპირდა! შეგიძლიათ ჩასვათ Messenger-ში."
      );
    });
  }

  /* -------------------------------------------------------------------------
   * Bootstrap
   * ---------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    cacheDom();
    loadStateFromStorage();
    dom.replySearchInput.value = state.replies.search || "";
    bindEvents();
    renderAll();
  });
})();
