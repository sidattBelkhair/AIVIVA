import type { Lang } from "@/lib/schemas";

// Three original short courses, so anyone can try the app without a PDF.

export type Sample = { id: string; lang: Lang; title: string; text: string };

export const SAMPLES: Sample[] = [
  {
    id: "security-en",
    lang: "en",
    title: "Intro to cybersecurity: the CIA triad",
    text: `[p.1]
Information security protects data and systems from harm. Most security goals fit in three words, known as the CIA triad: confidentiality, integrity and availability.
Confidentiality means that only authorized people can read the information. A leaked password list or a stolen laptop with unencrypted files are failures of confidentiality. The main tools are encryption, access control and authentication.
Encryption transforms readable data into ciphertext that is useless without the key. It must protect data at rest (on a disk) and data in transit (on a network). Access control decides who may do what. The principle of least privilege says that each user receives only the permissions needed for their work, so that a stolen account causes limited damage.
Authentication verifies identity. Multi-factor authentication combines at least two different kinds of proof: something you know (a password), something you have (a phone), or something you are (a fingerprint). Two passwords are not multi-factor authentication, because both are something you know.

[p.2]
Integrity means that information is accurate and has not been modified without authorization. If an attacker changes the amount of a bank transfer, the data may stay secret but its integrity is lost.
A cryptographic hash function, such as SHA-256, computes a short fixed-size fingerprint of a file. Changing a single bit of the file gives a completely different fingerprint. Comparing fingerprints therefore reveals a modification. A hash is not encryption: it has no key and it cannot be reversed to recover the original file.
A hash alone does not stop an attacker who can replace both the file and its published fingerprint. A digital signature solves this problem. The author signs the fingerprint with a private key, and anyone can verify it with the matching public key. The signature proves both integrity and the origin of the file.

[p.3]
Availability means that systems and data are accessible when authorized users need them. Hardware failures, power cuts and attacks can all reduce availability.
A denial-of-service (DoS) attack floods a server with requests until it can no longer answer real users. In a distributed attack (DDoS), the requests come from thousands of infected machines, which makes blocking a single address useless. Defenses include traffic filtering, rate limiting and spreading the load over several servers.
Redundancy removes single points of failure: if one server stops, another one takes over. Backups protect against loss and ransomware. The 3-2-1 rule recommends three copies of the data, on two different types of media, with one copy kept off-site. A backup that has never been restored in a test cannot be trusted.
The three goals can conflict. Very strict access rules improve confidentiality but may block a doctor who urgently needs a patient file, which harms availability. Security is therefore a balance based on the risks of each organization.`,
  },
  {
    id: "tcpip-fr",
    lang: "fr",
    title: "Réseaux : le modèle TCP/IP et la poignée de main TCP",
    text: `[p.1]
Le modèle TCP/IP décrit comment des machines différentes communiquent sur un réseau. Il est organisé en quatre couches : accès réseau, Internet, transport et application. Chaque couche rend un service à la couche supérieure et utilise le service de la couche inférieure.
La couche application contient les protocoles utilisés par les programmes, comme HTTP pour le web, DNS pour les noms de domaine ou SMTP pour le courrier. La couche transport assure la communication entre deux applications grâce aux numéros de port. La couche Internet achemine les paquets d'un réseau à l'autre grâce aux adresses IP. La couche accès réseau transmet les trames sur le support physique, par exemple Ethernet ou Wi-Fi.
Lors de l'envoi, chaque couche ajoute son propre en-tête aux données : c'est l'encapsulation. Un segment TCP est placé dans un paquet IP, lui-même placé dans une trame. À la réception, chaque couche retire l'en-tête qui la concerne : c'est la désencapsulation.

[p.2]
La couche transport propose deux protocoles principaux. TCP est orienté connexion et fiable : il numérote les octets, demande des accusés de réception, retransmet les segments perdus et remet les données dans l'ordre. UDP est sans connexion : il envoie des datagrammes sans garantie de livraison ni d'ordre, mais avec très peu de délai.
Avant d'échanger des données, TCP établit une connexion par une poignée de main en trois étapes. D'abord, le client envoie un segment SYN avec son numéro de séquence initial x. Ensuite, le serveur répond par un segment SYN-ACK : il acquitte x+1 et envoie son propre numéro de séquence initial y. Enfin, le client envoie un ACK qui acquitte y+1. La connexion est alors établie dans les deux sens.
Trois étapes sont nécessaires car chaque côté doit prouver qu'il peut envoyer et recevoir. Avec seulement deux étapes, le serveur ne saurait pas si le client a bien reçu son numéro de séquence, et une ancienne demande SYN retardée pourrait ouvrir une fausse connexion.

[p.3]
La fiabilité de TCP repose sur les numéros de séquence et les accusés de réception. Si un accusé n'arrive pas avant l'expiration d'un temporisateur, l'émetteur retransmet le segment. Le contrôle de flux utilise la fenêtre annoncée par le récepteur : l'émetteur n'envoie jamais plus de données que le récepteur ne peut en stocker. Le contrôle de congestion, lui, protège le réseau : l'émetteur réduit son débit lorsqu'il détecte des pertes.
Le choix entre TCP et UDP dépend de l'application. Le web classique, le courrier et le transfert de fichiers utilisent TCP, car une donnée manquante rendrait le résultat inutilisable. La voix sur IP et les jeux en ligne préfèrent souvent UDP, car un paquet en retard n'a plus d'intérêt.
La poignée de main peut être détournée. Dans une attaque SYN flood, l'attaquant envoie un grand nombre de segments SYN sans jamais envoyer l'ACK final. Le serveur garde de nombreuses connexions à moitié ouvertes et épuise ses ressources. Les SYN cookies limitent cette attaque : le serveur ne réserve de la mémoire qu'après la réception de l'ACK final.`,
  },
  {
    id: "databases-ar",
    lang: "ar",
    title: "أساسيات قواعد البيانات: الجداول والمفاتيح والعلاقات",
    text: `[p.1]
قاعدة البيانات هي مجموعة منظمة من البيانات يمكن تخزينها والبحث فيها وتعديلها بسهولة. في النموذج العلائقي تُحفظ البيانات في جداول. يمثل كل جدول نوعاً واحداً من الكيانات، مثل الطلاب أو المواد.
يتكون الجدول من صفوف وأعمدة. الصف (ويسمى أيضاً السجل) يمثل عنصراً واحداً، مثل طالب معين. والعمود (ويسمى أيضاً الحقل) يمثل خاصية واحدة، مثل الاسم أو تاريخ الميلاد، وله نوع بيانات محدد مثل النص أو العدد أو التاريخ.
نظام إدارة قواعد البيانات (SGBD) هو البرنامج الذي ينفذ العمليات على البيانات، مثل PostgreSQL وMySQL. ونستعمل لغة SQL للتخاطب معه. ويتميز عن الملفات العادية بأنه يمنع البيانات غير الصالحة، ويسمح لعدة مستخدمين بالعمل في الوقت نفسه، ويتحكم في صلاحيات الوصول.

[p.2]
المفتاح الأساسي (clé primaire) هو عمود أو مجموعة أعمدة تميز كل صف عن غيره. يجب أن تكون قيمته فريدة ولا يمكن أن تكون فارغة (NULL). رقم تسجيل الطالب مفتاح أساسي جيد، أما الاسم فليس كذلك لأن طالبين قد يحملان الاسم نفسه.
المفتاح الأجنبي (clé étrangère) هو عمود في جدول يشير إلى المفتاح الأساسي في جدول آخر. مثلاً يحتوي جدول التسجيلات على رقم الطالب الذي يشير إلى جدول الطلاب.
يضمن المفتاح الأجنبي السلامة المرجعية: لا يمكن تسجيل علامة لطالب غير موجود، ولا يمكن حذف طالب ما زالت له تسجيلات إلا إذا حددنا قاعدة لذلك، مثل الحذف المتتالي (CASCADE). وهكذا لا تبقى في قاعدة البيانات مراجع إلى صفوف غير موجودة.

[p.3]
هناك ثلاثة أنواع من العلاقات بين الجداول. في علاقة واحد إلى واحد يرتبط كل صف بصف واحد على الأكثر، مثل الطالب وبطاقته الجامعية. وفي علاقة واحد إلى متعدد يرتبط صف واحد بعدة صفوف، مثل القسم وطلابه، ونضع المفتاح الأجنبي في جهة "المتعدد"، أي في جدول الطلاب.
وفي علاقة متعدد إلى متعدد يدرس الطالب عدة مواد، ويدرس المادة الواحدة عدة طلاب. لا يمكن تمثيل هذه العلاقة بمفتاح أجنبي واحد، لذلك ننشئ جدولاً وسيطاً يحتوي على مفتاحين أجنبيين: رقم الطالب ورقم المادة. ويمكن أن يحمل هذا الجدول معلومات إضافية مثل العلامة.
يساعد تقسيم البيانات إلى جداول مترابطة على تجنب التكرار. إذا كتبنا اسم القسم في صف كل طالب، فإن تغيير الاسم يتطلب تعديل صفوف كثيرة، وقد ننسى بعضها فتصبح البيانات متناقضة. أما إذا حفظنا الاسم مرة واحدة في جدول الأقسام فيكفي تعديل واحد. ولجمع البيانات من عدة جداول نستعمل عملية الربط (JOIN).`,
  },
];
