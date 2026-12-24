/**
 * HỘI THOẠI & HÀNH ĐỘNG TƯƠNG TÁC NPC
 * Ngọc Rồng Thế Giới Mở — TypeScript + HTML5 Canvas
 *
 * - 6 NPC Đợt 1: kame_roshi, kame_fisher, aru_elder, arrival_elder, paozu_goku, paozu_chichi
 * - 6 NPC Đợt sắp mở: bulma, karin, kami, satan, yamcha, guru
 */

export type PlayableRace = 'saiyan' | 'namek' | 'earth' | 'frieza';

export type NpcQuestState = 'none' | 'offer' | 'in_progress' | 'complete';

export type NpcActionId =
  | 'heal_full'
  | 'open_mentor'
  | 'open_shop'
  | 'open_craft'
  | 'heal_disciple'
  | 'unlock_potential'
  | (string & {});

export interface NpcAction {
  id: NpcActionId;
  label: string;
  description?: string;
}

export interface NpcQuestLines {
  /** Hỗ trợ placeholder `{questTitle}` (tự thay cụm tự nhiên nếu không truyền tên NV) */
  offer: string;
  inProgress: string;
  complete: string;
}

export interface NpcDialogueProfile {
  id: string;
  speakerName: string;
  title: string;
  location: string;
  batch: 1 | 2;
  greeting: string;
  idleLines: readonly string[];
  raceLines?: Partial<Record<PlayableRace, string>>;
  highTierLines: readonly [string, string];
  questLines: NpcQuestLines;
  actions: readonly NpcAction[];
}

export interface NpcTalkContext {
  race: PlayableRace;
  powerTier: number;
  questState: NpcQuestState;
  questTitle?: string;
  /** Tùy chọn: true sẽ trả về greeting khi mở hộp thoại lần đầu và chưa có NV */
  isFirstTalk?: boolean;
  /**
   * Tùy chọn: chỉ số xoay vòng hội thoại (giữ hàm thuần 100%, không flicker khi render).
   * Gợi ý truyền bộ đếm click tăng dần hoặc số nguyên ngẫu nhiên lúc vừa mở thoại.
   */
  pickIndex?: number;
}

export interface NpcTalkResult {
  speakerName: string;
  title: string;
  line: string;
  actions: NpcAction[];
}

// ============================================================================
// DỮ LIỆU 12 NPC
// ============================================================================

export const NPC_PROFILES: Record<string, NpcDialogueProfile> = {
  // --------------------------------------------------------------------------
  // ĐỢT 1 — ĐANG CÓ SẴN TRÊN BẢN ĐỒ
  // --------------------------------------------------------------------------
  kame_roshi: {
    id: 'kame_roshi',
    speakerName: 'Quy Lão Kame',
    title: 'Võ Sư Huyền Thoại · Đảo Kame',
    location: 'Đảo Kame',
    batch: 1,
    greeting: 'Ồ! Khách quý ghé đảo Kame! Lại đây tập võ hay tìm Đậu Thần thế, nhóc?',
    idleLines: [
      'Hồi trẻ ta phong độ lắm, một chiêu Kamehameha thổi bay cả ngọn núi luôn!',
      'Hết máu hết KI thì cứ bảo lão. Đừng có cố quá rồi nằm đo sàn ngoài bãi cát nhé.',
      'Nhớ cất kỹ Đậu Thần trong túi. Đánh Boss mà quên mang đậu thì chỉ có nước chạy tụt dép!',
      'Đeo mai rùa chạy bộ quanh đảo là bí kíp vô địch đấy... còn lão giờ già rồi, nằm võng nghỉ tí đã.',
      'Khí thế của cháu chưa chín đâu. Mở bảng Truyền Thụ Võ Đạo lên, ta dạy cho vài đường quyền!',
      'Biển hôm nay đẹp quá, ra ngắm cảnh chút thôi... à ý ta là ngắm mây ngắm trời nhé!',
    ],
    raceLines: {
      saiyan: 'Lại một nhóc Xayda máu chiến! Đánh nhau ít thôi, kẻo làm vỡ luôn cái nhà hồng của lão!',
      namek: 'Chà, người Namek điềm đạm ghê. Cháu có bí kíp tái tạo nào thì chia lão với nhé!',
      earth: 'Dân Trái Đất chân chính đây rồi! Cố luyện nhé, người thường chăm chỉ vẫn đấm bay ác nhân như thường!',
      frieza: 'Ái chà, sát khí tộc Frieza hả? Ngồi uống trà nói chuyện đàng hoàng, cấm phóng chưởng hỏng đảo!',
    },
    highTierLines: [
      'Chà chà... khí áp của cháu rung cả mái nhà Kame rồi! Hồi trẻ lão cũng chỉ cỡ này thôi... à chắc kém tí.',
      'Thật đáng nể! Giờ ra vũ trụ đánh nhau, có khi lão phải xin đi theo xách dép cho cháu mất!',
    ],
    questLines: {
      offer: 'Này nhóc, giúp lão xử lý {questTitle} đi. Xong việc lão thưởng xứng đáng, không thiếu đâu!',
      inProgress: 'Sao rồi, {questTitle} xong chưa? Nhanh tay lên, lão đang chờ để ngủ trưa đây.',
      complete: 'Khá lắm! Đúng là đồ đệ lão chấm mắt. Cầm phần thưởng đi rồi rảnh qua đảo tập tiếp!',
    },
    actions: [
      { id: 'heal_full', label: 'Hồi đầy HP & KI', description: 'Nghỉ tại Đảo Kame, hồi 100% HP & KI' },
      { id: 'open_mentor', label: 'Truyền Thụ Võ Đạo', description: 'Mở bảng 4 nhánh Sư Phụ' },
    ],
  },

  kame_fisher: {
    id: 'kame_fisher',
    speakerName: 'Ngư Dân Đảo Kame',
    title: 'Ngư Dân Biển Khơi · Đảo Kame',
    location: 'Đảo Kame',
    batch: 1,
    greeting: 'Chào bạn hiền! Biển đảo Kame hôm nay êm lắm, cần tôi chỉ đường ra khơi không?',
    idleLines: [
      'Muốn sang Đảo Làng Aru hay về Làng Khởi Hành thì bấm [F] bay vượt biển nhé, đừng lội bộ kẻo ướt giày!',
      'Sáng nay tôi mới câu hụt con Cua Đá Khổng Lồ to bằng cái thúng. Càng nó kẹp gãy luôn cần tre!',
      'Đám Hải Tặc dạo này hay lượn lờ vùng biển xa. Bạn ra đó săn đồ nhớ nạp đầy KI trước nhé.',
      'Quy Lão cứ rủ tôi nâng tạ chung, nhưng tôi thấy ngồi câu cá chill hơn nhiều!',
      'Bay trên biển nhớ canh KI đấy. Hết KI giữa chừng là rơi xuống làm bạn với đàn cá luôn!',
      'Chiều nay câu được mấy con cá ngừ béo múp, lát đem biếu cụ Roshi làm mồi nhắm.',
    ],
    raceLines: {
      saiyan: 'Ui chà, người Xayda khỏe thế! Hôm nào rảnh bắt giùm tôi con cá mập khổng lồ nhé.',
      namek: 'Nghe đồn người Namek uống nước là no. Sống ở đảo biển này chắc bạn hợp lắm đấy!',
      earth: 'Đồng hương Trái Đất đây rồi! Nhớ bấm [F] mỗi khi cần bay qua lại giữa các đảo nhé.',
      frieza: 'Ờ... chào ngài! Xin ngài đừng đóng băng bãi câu của tôi nhé, tôi sợ lạnh lắm...',
    },
    highTierLines: [
      'Trời ơi, bạn bay lướt qua một cái là sóng biển dạt ra hai bên luôn! Đúng là cao thủ hàng thật.',
      'Có bạn canh giữ vùng biển này thì lũ Hải Tặc với Cua Đá Khổng Lồ hết dám bén mảng rồi!',
    ],
    questLines: {
      offer: 'Gặp bạn đúng lúc quá! Bạn giúp tôi giải quyết {questTitle} ngoài mép đảo được không?',
      inProgress: 'Cẩn thận nhé, {questTitle} ngoài đó khó nhằn lắm. Bấm [F] bay cho lẹ khi cần rút!',
      complete: 'Ôi cảm ơn bạn nhiều! Bãi cá của tôi yên ổn rồi, mời bạn nhận quà cảm tạ nhé.',
    },
    actions: [],
  },

  aru_elder: {
    id: 'aru_elder',
    speakerName: 'Trưởng Làng Aru',
    title: 'Trưởng Làng · Đảo Làng Aru',
    location: 'Đảo Làng Aru',
    batch: 1,
    greeting: 'A, chào vị khách phương xa! Cảm ơn cháu ghé thăm Làng Aru... dạo này làng khổ sở quá.',
    idleLines: [
      'Lũ Gấu Ăn Cướp cứ rình ngoài đồng, hễ dân làng thu hoạch là chúng lao vào cướp sạch.',
      'Mấy con Robot Red Ribbon vừa nặng vừa cứng giáp, nông dân bọn ta cuốc xẻng đánh không lại!',
      'Ngày xưa làng ta yên ả lắm, chỉ có tiếng cối xay gió. Giờ đâu đâu cũng nghe tiếng máy rầm rầm.',
      'Thấy đồ rớt từ bọn robot, cháu cứ nhặt mà nâng trang bị cho chắc tay.',
      'Cần hồi sức hay học chiêu mới thì cháu bấm [F] bay về Đảo Kame gặp Quy Lão nhé!',
    ],
    raceLines: {
      saiyan: 'Trông cháu dữ tợn quá... nhưng nếu chịu đánh đuổi băng Gấu Ăn Cướp thì cả làng mang ơn!',
      namek: 'Người Namek hiền hậu thật đấy. Lũ robot cứ phá ruộng vườn, nhờ cháu giúp một tay!',
      earth: 'Dân Trái Đất thương nhau là nhất! Cố bảo vệ quê hương khỏi tay sai Red Ribbon nhé cháu.',
      frieza: 'Ôi... ngài không phải người của quân Red Ribbon đấy chứ? Xin tha cho ngôi làng nghèo này!',
    },
    highTierLines: [
      'Cả làng Aru giờ truyền tai nhau uy danh của cháu! Bọn Gấu Ăn Cướp nghe tên đã run lẩy bẩy.',
      'Có cường giả như cháu đứng sau, lũ Robot Red Ribbon chắc chẳng dám đặt chân tới đảo nữa!',
    ],
    questLines: {
      offer: 'Cháu ơi, làng đang khốn đốn vì {questTitle}. Mong cháu ra tay cứu giúp dân làng!',
      inProgress: 'Vụ {questTitle} vẫn chưa xong hả cháu? Đám quái ngoài kia hung hăng lắm, nhớ cẩn thận.',
      complete: 'May nhờ có cháu! Làng Aru lại yên ổn rồi. Ta gom chút quà nhỏ, cháu đừng chê nhé.',
    },
    actions: [],
  },

  arrival_elder: {
    id: 'arrival_elder',
    speakerName: 'Trưởng Làng Khởi Hành',
    title: 'Người Dẫn Đường · Làng Khởi Hành',
    location: 'Làng Khởi Hành',
    batch: 1,
    greeting: 'Chào mừng tân binh tới Làng Khởi Hành! Trước khi ra giang hồ, nghe ta dặn vài điều nhé.',
    idleLines: [
      'Trước khi đánh quái xa, nhớ mở túi mặc đủ trang bị và thủ sẵn Đậu Thần phòng thân.',
      'Đi thẳng lên phía Bắc sẽ tới Rừng Paozu — quê hương Goku đấy, quái khỏe nhưng rớt đồ ngon!',
      'Muốn gặp Quy Lão học Tuyệt Kỹ? Bấm [F] bay vượt biển hướng sang Đảo Kame nhé.',
      'Đánh quái có Tiềm Năng thì cộng chỉ số đi, đừng ôm cả đống rồi lại bảo sao đánh yếu!',
      'Đột phá từng Bậc Sức Mạnh, cháu sẽ mở khóa thêm điểm Truyền Thụ Võ Đạo miễn phí.',
      'Hết máu thì lùi về làng thở chút hoặc cắn một hạt Đậu Thần là lại sung như mới!',
    ],
    raceLines: {
      saiyan: 'Tộc Xayda sát thương bùng nổ lắm! Luyện biến hình sớm nhé, nhớ canh kỹ thanh KI.',
      namek: 'Tộc Namek trâu bò và hồi phục cực tốt. Cứ mặc thêm đồ HP là solo Boss khỏi sợ.',
      earth: 'Tộc Trái Đất cân bằng dễ chơi nhất! Khống chế chuẩn là hạ được quái mạnh hơn mình luôn.',
      frieza: 'Tộc Frieza tốc độ và chưởng KI đỉnh lắm. Giữ khoảng cách khéo thì quái chưa chạm tới đã gục!',
    },
    highTierLines: [
      'Mới ngày nào cháu còn hỏi cách xài Đậu Thần... giờ uy lực đã sánh ngang đại cao thủ rồi!',
      'Làng Khởi Hành tự hào khi tiễn bước một huyền thoại như cháu. Cứ vươn tới đỉnh cao vũ trụ đi!',
    ],
    questLines: {
      offer: 'Ta có việc này rất hợp để cháu luyện tay: {questTitle}. Sẵn sàng chưa nào?',
      inProgress: 'Cháu vẫn đang làm {questTitle} nhỉ? Kiểm tra lại trang bị và Đậu Thần rồi tiến lên nhé!',
      complete: 'Làm tốt lắm, tiến bộ thần tốc đấy! Nhận phần thưởng rồi chuẩn bị cho chặng đường lớn hơn.',
    },
    actions: [],
  },

  paozu_goku: {
    id: 'paozu_goku',
    speakerName: 'Goku',
    title: 'Chiến Binh Khỉ Con · Rừng Paozu',
    location: 'Rừng Paozu & Nhà Goku',
    batch: 1,
    greeting: 'Yo! Cuối cùng cũng có người ghé Rừng Paozu! Cậu tới đây để đấu thử với tớ à?',
    idleLines: [
      'Ớ... bụng tớ lại kêu ọt ọt rồi. Luyện chút nữa rồi về ăn ba chục bát cơm của Chi Chi thôi!',
      'Khí của cậu thú vị ghê! Đánh thắng quái trong rừng xong, so tài với tớ một hiệp nhé?',
      'Đừng coi thường quái ở Paozu nha, hồi nhỏ tớ từng đấm mỏi tay mới hạ nổi con khủng long!',
      'Cậu học được chưởng Kamehameha chưa? Nhìn dễ vậy thôi mà ngốn KI ra phết đấy!',
      'Đánh nhau mệt thì cứ qua nhờ Chi Chi nấu cơm... nhưng nhớ đừng chọc cô ấy giận nha!',
      'Cứ gặp người mạnh là tay chân tớ lại ngứa ngáy không chịu nổi. Thế giới này rộng thật đấy!',
    ],
    raceLines: {
      saiyan: 'Ơ, cậu cũng có dòng máu Xayda hả? Đã quá! Hôm nào biến hình đấu hết sức nhé!',
      namek: 'Cậu giống Piccolo lắm luôn! Đừng lo, tớ không đánh thật đâu... chỉ đấu nhẹ 100% sức thôi!',
      earth: 'Chiến binh Trái Đất xịn ghê! Giống Krillin bạn tớ, nhỏ con mà đấm đau cực kỳ!',
      frieza: 'Hửm? Trông cậu giống Frieza thật... nhưng nếu không phá Trái Đất thì mình vẫn làm bạn!',
    },
    highTierLines: [
      'Whoa!! Sức mạnh của cậu tăng vọt khủng khiếp quá! Tớ nổi da gà rồi, đấu ngay một trận đi!',
      'Tuyệt vời quá đi mất! Cứ đà này sớm muộn cậu cũng vượt xa cả giới hạn của tớ hiện giờ!',
    ],
    questLines: {
      offer: 'Ê, trong rừng đang có {questTitle} vui lắm. Cậu giúp tớ nha, xong tớ đãi thịt nướng!',
      inProgress: 'Sao rồi, {questTitle} xong chưa? Cố lên nha, tớ cũng hóng xem sức cậu tới đâu!',
      complete: 'Oa, cậu xử gọn ơ luôn! Mạnh thật đấy, nhận thưởng rồi mau ăn chút gì lấy sức đi!',
    },
    actions: [],
  },

  paozu_chichi: {
    id: 'paozu_chichi',
    speakerName: 'Chi Chi',
    title: 'Bà Chủ Nhà Goku · Rừng Paozu',
    location: 'Rừng Paozu & Nhà Goku',
    batch: 1,
    greeting: 'Chào cháu! Lại đi tìm anh Goku hả? Ông ấy đánh nhau bỏ bữa nữa là cô không cho vào nhà đâu!',
    idleLines: [
      'Cái ông Goku kia thật hết thuốc chữa! Hễ nghe thấy ai mạnh là bỏ cả mâm cơm chạy mất dép!',
      'Cháu nhớ nhắc thằng Gohan học bài đầy đủ giùm cô nhé, đừng có suốt ngày lôi nó đi luyện võ!',
      'Đánh nhau cũng phải ăn uống giữ sức. Đệ tử cháu mệt lử rồi kìa, vào làm bát cơm nóng đi!',
      'Chiến binh gì mà mỗi bữa hết bay cả nồi cơm tám. May mà cô trồng đủ rau ngoài vườn!',
      'Nhìn nhà cửa yên bình vậy thôi chứ hễ Goku luyện công trước sân là lại gãy đôi mấy gốc cây.',
    ],
    raceLines: {
      saiyan: 'Chao ôi, lại một người Xayda nữa! Cháu ăn mấy nồi cơm để cô biết còn cắm thêm gạo?',
      namek: 'May quá có người Namek tới chơi, đỡ tốn tiền thịt! Cháu uống nước suối nhà cô mát lắm.',
      earth: 'Nhìn cháu sáng sủa thế này, giá mà chịu học làm bác sĩ kỹ sư thay vì suốt ngày đấm đá!',
      frieza: 'Hừ! Dù cháu từ hành tinh nào tới, bước vào bếp nhà cô là phải bỏ giày và ăn hết rau!',
    },
    highTierLines: [
      'Chà, mạnh dữ vậy sao? Mà dù cháu có cứu cả vũ trụ đi nữa thì vẫn phải ăn cơm đúng giờ nhé!',
      'Giỏi lắm! Giờ Goku có đối thủ xứng tầm rồi... miễn hai đứa đừng phá nát sân sau nhà cô.',
    ],
    questLines: {
      offer: 'Cháu ơi, rảnh thì giúp cô lo {questTitle} với. Giao cho Goku chắc anh ấy lại quên mất!',
      inProgress: 'Xong việc {questTitle} chưa cháu? Về sớm cô nấu canh nóng cho cả sư đồ cháu ăn nhé.',
      complete: 'Ôi chu đáo quá đi! Có cháu giúp cô nhẹ cả người. Nhận quà đi, nhớ ăn no rồi mới lên đường!',
    },
    actions: [
      {
        id: 'heal_disciple',
        label: 'Bữa cơm nhà Goku',
        description: 'Hồi đầy thể lực Đệ tử & 100% HP/KI',
      },
    ],
  },

  // --------------------------------------------------------------------------
  // ĐỢT SẮP MỞ — ĐỂ SẴN TRONG DATA
  // --------------------------------------------------------------------------
  bulma: {
    id: 'bulma',
    speakerName: 'Bulma',
    title: 'Thiên Tài Capsule Corp · Tây Đô',
    location: 'Thành Phố Tây Đô',
    batch: 2,
    greeting: 'Chào cậu! Đứng trước thiên tài vĩ đại nhất Capsule Corp đấy, cần nâng cấp đồ hay Radar nào?',
    idleLines: [
      'Radar Ngọc Rồng đời mới vừa sửa xong, bắt tín hiệu sắc nét xuyên cả bầu khí quyển!',
      'Đem vật liệu hiếm tới đây, tôi rèn lại giáp và vũ khí chuẩn công nghệ Capsule cho cậu.',
      'Phi thuyền trọng lực vẫn đang bảo dưỡng... cấm nhấn lung tung nút đỏ trên bảng điều khiển!',
      'Đàn ông quanh đây suốt ngày đấm với đá. May có bộ óc thiên tài của tôi giữ cả thế giới chạy ổn!',
      'Hộp Capsule bé tí mà nhét cả biệt thự, công nghệ nhà tôi vô đối hành tinh rồi!',
    ],
    raceLines: {
      saiyan: 'Lại một người Xayda cộc tính! Giữ gìn giáp chiến tôi thiết kế nhé, đắt cắt cổ đấy.',
      namek: 'Công nghệ Namek thú vị thật! Hôm nào cho tôi mượn bản vẽ phi thuyền của hành tinh cậu nhé.',
      earth: 'Khách quen Tây Đô đây rồi! Cần đồ xịn hay chế tạo gì cứ mở quầy Capsule Corp.',
      frieza: 'Ồ, công nghệ vũ trụ bên cậu hiện đại phết... nhưng khoản sáng chế vẫn chưa qua mặt tôi đâu!',
    },
    highTierLines: [
      'Máy đo công suất suýt nổ tung luôn rồi! Cậu làm cháy máy tôi là phải đền bằng nguyên liệu xịn đấy!',
      'Ấn tượng thật! Đúng là phải trang bị cỡ thần thoại của Capsule Corp mới xứng tầm sức mạnh của cậu.',
    ],
    questLines: {
      offer: 'Này, phòng thí nghiệm của tôi đang cần dữ liệu cho {questTitle}. Giúp tôi một tay nhé!',
      inProgress: 'Vẫn đang xử lý {questTitle} à? Radar của tôi đang chờ tín hiệu báo về đấy.',
      complete: 'Hoàn hảo! Đúng tiến độ tôi thích. Cầm phần thưởng và ghé Lò rèn khi muốn lên đời trang bị!',
    },
    actions: [
      { id: 'open_craft', label: 'Lò rèn / Chế tạo', description: 'Nâng cấp & chế tạo trang bị Capsule' },
      { id: 'open_shop', label: 'Cửa hàng Capsule', description: 'Mua vật tư & thiết bị hỗ trợ' },
    ],
  },

  karin: {
    id: 'karin',
    speakerName: 'Thần Mèo Karin',
    title: 'Miêu Tiên · Tháp Karin',
    location: 'Tháp Karin',
    batch: 2,
    greeting: 'Meo... Leo tới tận đỉnh Tháp Karin là có bản lĩnh rồi đấy. Người trẻ tìm lão vì Đậu Thần chăng?',
    idleLines: [
      'Đậu Thần không mọc tùy tiện đâu. Chỉ một hạt thôi cũng đủ no suốt mười ngày.',
      'Nước Siêu Thánh chẳng có phép màu sẵn... chính quá trình giành lấy nó mới làm ngươi mạnh lên.',
      'Lắng nghe hơi thở đối thủ trước khi vung đòn. Nhanh chưa chắc đã thắng nếu tâm còn động.',
      'Hôm trước có kẻ tự tin lắm, vừa nhảy lên là trượt tay rớt tọt xuống chân tháp. Ha ha!',
      'Nhìn từ đỉnh tháp này, mọi ân oán dưới hạ giới nhỏ bé như hạt bụi vậy.',
    ],
    raceLines: {
      saiyan: 'Khí Xayda nóng nảy như lửa. Học cách bình tâm đi, ngươi còn đi xa hơn thế nhiều.',
      namek: 'Lão thích phong thái tĩnh lặng của tộc Namek. Mời ngươi ngồi thưởng trà trên tháp.',
      earth: 'Bền bỉ leo lên tới đây, ý chí người Trái Đất quả nhiên không thể xem thường.',
      frieza: 'Đừng nhìn lão bằng ánh mắt đó. Trên tháp này, mọi sát khí đều hóa thành gió thoảng thôi.',
    },
    highTierLines: [
      'Lão sống hàng trăm năm, hiếm thấy ai mang luồng khí thuần khiết mà áp đảo như ngươi.',
      'Đậu Thần của lão chắc sắp không theo kịp lượng tiêu hao từ những trận đánh tầm cỡ ngươi rồi.',
    ],
    questLines: {
      offer: 'Muốn chứng minh tâm trí vững vàng, hãy hoàn thành thử thách {questTitle} đi.',
      inProgress: 'Thử thách {questTitle} vẫn còn dang dở. Đừng nóng vội, cứ đi từng bước chắc chắn.',
      complete: 'Tốt lắm! Thân và tâm ngươi đều đã tiến thêm một bậc. Hãy nhận lấy ân huệ từ Tháp Karin.',
    },
    actions: [
      { id: 'open_shop', label: 'Tiệm Đậu Thần', description: 'Đổi & mua Đậu Thần cùng vật phẩm' },
    ],
  },

  kami: {
    id: 'kami',
    speakerName: 'Thượng Đế Kami',
    title: 'Đấng Sáng Thế · Thần Điện',
    location: 'Thần Điện Thượng Đế',
    batch: 2,
    greeting: 'Chào con, người đã bước lên Thần Điện. Ta luôn dõi theo sự an nguy của Trái Đất từ nơi này.',
    idleLines: [
      'Ngọc Rồng là biểu tượng hy vọng của thế giới, chớ nên lạm dụng điều ước vì lòng tham.',
      'Từ độ cao này, ta cảm nhận rõ từng luồng tà khí trỗi dậy ở khắp bốn phương.',
      'Sức mạnh lớn luôn đi kèm trách nhiệm nặng nề. Hãy dùng võ đạo để che chở kẻ yếu.',
      'Học cách hòa hợp với nội tâm chính mình, đó mới là cảnh giới tối thượng của người luyện võ.',
      'Phòng tập thời gian ẩn chứa sức ép khắc nghiệt. Chỉ kẻ sẵn sàng mới nên đặt chân vào.',
    ],
    raceLines: {
      saiyan: 'Bản năng Xayda có thể hủy diệt, cũng có thể cứu rỗi hành tinh này. Lựa chọn ở con.',
      namek: 'Chào người đồng tộc Namek! Thật ấm lòng khi lắng nghe hơi thở quê hương nơi đất khách.',
      earth: 'Ta quý sự kiên cường của con người Trái Đất. Mong con luôn giữ vững trái tim sáng.',
      frieza: 'Dù quá khứ tộc con mang nhiều bóng tối, Thần Điện này vẫn rộng mở cho kẻ hướng thiện.',
    },
    highTierLines: [
      'Ngay cả quyền năng Thượng Đế của ta cũng khó mà sánh bằng luồng khí con đang sở hữu.',
      'Trái Đất thật may mắn khi có một người canh giữ vĩ đại như con giữa thời đại biến động này.',
    ],
    questLines: {
      offer: 'Ta cảm nhận điềm bất an quanh {questTitle}. Con có nguyện gánh vác sứ mệnh này?',
      inProgress: 'Mọi ánh nhìn trên Thần Điện đang hướng về {questTitle}. Hãy kiên trì tới cùng.',
      complete: 'Công đức của con đã được khắc ghi nơi Thần Điện. Hãy nhận lấy phước lành này.',
    },
    actions: [
      { id: 'open_mentor', label: 'Truyền Thụ Võ Đạo', description: 'Khai ngộ nhánh Thiên Mệnh & Võ Học' },
    ],
  },

  satan: {
    id: 'satan',
    speakerName: 'Satan (Hercule)',
    title: 'Nhà Vô Địch Thế Giới · TP Satan',
    location: 'Thành Phố Satan',
    batch: 2,
    greeting: 'HÁ HÁ HÁ! Quỳ xuống nào... à nhầm, chào mừng tới gặp ngài Satan vĩ đại — Nhà Vô Địch Số 1!',
    idleLines: [
      'Mấy vụ tia sáng nổ ầm trời ngoài kia á? Toàn ảo thuật rẻ tiền với dây cáp thôi, tin ta đi!',
      'Bình thường ta chấp cả vũ trụ bằng một tay đấy... chỉ tiếc hôm nay hơi đau bụng đột xuất!',
      'Nhớ mua áo thun chữ ký chính chủ Satan nhé, mặc vào đảm bảo oai như cóc!',
      'Cell á? Majin Buu á? Tất cả đều run rẩy trước nắm đấm vô địch của ta! *nuốt nước bọt*',
      'Lên đài thi đấu thì quan trọng nhất là ánh đèn flash và tạo dáng thật ngầu!',
      'Nói nhỏ này... lát có quái xông tới thì nhớ đứng chắn trước ta nhé, ta đang bị chuột rút!',
    ],
    raceLines: {
      saiyan: 'Tóc dựng đứng chĩa lên trời thế kia hả? Kỹ xảo gel khá đấy, nhưng thua xa râu của ta!',
      namek: 'Da xanh lè chắc hóa trang đi lễ hội đúng không? Đừng lên sàn giành cúp của ta là được!',
      earth: 'Fan hâm mộ chân chính đây rồi! Cứ hò reo thật to, phần hào quang cứ để ta gánh!',
      frieza: 'Ối mẹ ơi... à khụ, bụng ta lại quặn lên rồi! Xin ngài đừng đập tượng đài của ta!',
    },
    highTierLines: [
      'Á... áp lực gì thế này?! Khụ khụ, bụng ta đau dữ dội quá! Ta nhường ngươi làm phó vô địch nhé!',
      'Ôi trời, người mạnh cỡ này mà cũng là fan của ta sao? Mau ký thỏa thuận đồng minh ngay đi!',
    ],
    questLines: {
      offer: 'Ta vốn định tự xử lý {questTitle}, nhưng đau bụng quá nên nhường vinh dự cho ngươi đấy!',
      inProgress: 'Sao rồi, {questTitle} xong chưa? Ta đang bận phỏng vấn chứ không hề trốn đâu!',
      complete: 'Khá lắm đồ đệ của ta! Cả thế giới sẽ tung hô... ừm, cả hai chúng ta! Nhận tiền thưởng nè!',
    },
    actions: [
      { id: 'open_shop', label: 'Cửa hàng Đại Hội', description: 'Vật phẩm lưu niệm & đồ thi đấu' },
    ],
  },

  yamcha: {
    id: 'yamcha',
    speakerName: 'Yamcha',
    title: 'Cựu Đạo Tặc Sói · Sa Mạc Yamcha',
    location: 'Sa Mạc Yamcha',
    batch: 2,
    greeting: 'Yo! Vượt bão cát tới đây là giỏi đấy. Tôi với Puar đang canh chừng đám cướp quanh khu này.',
    idleLines: [
      'Lang Nha Phong Phong Quyền mà tung ra thì đám cướp sa mạc bay tứ tung luôn!',
      'Puar dạo này biến hình khéo lắm, hôm qua còn giả làm bình nước lừa đẹp hai tên trộm.',
      'Nhắc tới mấy con quái tự nổ là tôi lại lạnh sống lưng... cậu đi săn nhớ giữ khoảng cách nhé!',
      'Sa mạc ban ngày nóng rát, đêm lạnh căm. Nhớ thủ đủ Đậu Thần trước khi đi sâu vào bãi cát.',
      'Tuy giờ tôi hay đánh bóng chày kiếm tiền, nhưng cốt cách võ sĩ thì chưa bỏ bao giờ nha!',
    ],
    raceLines: {
      saiyan: 'Hồi xưa tôi từng hơi ngại người Xayda đấy... nhưng giờ làm đồng đội thì quá ổn rồi!',
      namek: 'Cậu có dư ngụm nước mát nào không? Giữa sa mạc nhìn thấy màu xanh là mát cả mắt.',
      earth: 'Anh em Trái Đất cố lên! Tụi mình không biến hình lòe loẹt nhưng kỹ năng sinh tồn đỉnh khỏi bàn!',
      frieza: 'Tránh xa cái hố cát ra chút nhé, tôi nhạy cảm với sát khí đến từ vũ trụ lắm!',
    },
    highTierLines: [
      'Đỉnh thật đấy! Coi bộ mùa giải đại hội võ thuật tới tôi xin rút sớm cho đỡ quê.',
      'Sức mạnh cỡ cậu mà đồng hành cùng tôi với Puar thì cả cái sa mạc này sạch bóng lũ cướp!',
    ],
    questLines: {
      offer: 'Này, bọn cướp sa mạc lại gây chuyện với {questTitle}. Cậu xử giúp tôi một tay nhé?',
      inProgress: 'Vụ {questTitle} sao rồi? Coi chừng bị bọn nó đánh úp từ sau đụn cát đấy!',
      complete: 'Ngầu lắm bạn hiền! Puar nãy giờ cứ khen cậu mãi. Cầm thưởng đi rồi làm ly nước mát!',
    },
    actions: [],
  },

  guru: {
    id: 'guru',
    speakerName: 'Trưởng Lão Guru',
    title: 'Đại Trưởng Lão · Hành Tinh Namek',
    location: 'Hành Tinh Namek',
    batch: 2,
    greeting: 'Chào người con của tinh tú. Ta cảm nhận ngọn lửa tiềm năng đang ngủ yên trong tâm hồn ngươi...',
    idleLines: [
      'Hành tinh Namek chuộng hòa bình, nhưng khi giông bão tới, sức mạnh nội tại phải được đánh thức.',
      'Tiềm năng sâu nhất không nằm ở nắm đấm, mà nằm ở ý chí không bao giờ khuất phục.',
      'Bầu trời Namek không có đêm tối, cũng như hy vọng không tắt khi lòng người còn chính trực.',
      'Nail luôn canh giữ trước thềm điện. Đến với thiện chí thì cửa nhà ta luôn rộng mở.',
      'Khai phá tiềm năng chỉ là khởi đầu; cách rèn luyện mới quyết định ngươi sẽ trở thành ai.',
    ],
    raceLines: {
      saiyan: 'Ta nghe thấy tiếng gầm kiêu hãnh của Xayda trong máu ngươi. Hãy biến nó thành khiên che chở!',
      namek: 'Con của dòng giống Namek ta... lại đây, để ta đánh thức nguồn sinh lực cội nguồn cho con.',
      earth: 'Một linh hồn Trái Đất nhỏ bé nhưng lại ẩn chứa ánh sáng rực rỡ đến lạ kỳ!',
      frieza: 'Ta từng đau lòng vì dã tâm tộc ngươi. Nhưng hôm nay, trong lòng ngươi đã có mầm đổi thay.',
    },
    highTierLines: [
      'Nguồn lực trong ngươi giờ đã vượt xa những gì bàn tay già nua này có thể đo đếm được.',
      'Thật kỳ diệu... dường như giới hạn của sinh linh đã bị ngươi phá vỡ từ lâu.',
    ],
    questLines: {
      offer: 'Vận mệnh Namek đang cần ngươi góp sức cho {questTitle}. Ngươi sẵn lòng chứ?',
      inProgress: 'Ta vẫn chờ tin lành từ {questTitle}. Hãy để trực giác dẫn đường cho ngươi.',
      complete: 'Ngươi đã làm nên điều kỳ diệu. Mong phước lành cổ xưa của Namek luôn song hành cùng ngươi!',
    },
    actions: [
      {
        id: 'unlock_potential',
        label: 'Khai phá Tiềm Năng',
        description: 'Đánh thức sức mạnh ẩn trong nhân vật',
      },
    ],
  },
};

// ============================================================================
// HÀM THUẦN (PURE FUNCTIONS)
// ============================================================================

const FALLBACK_RESULT: NpcTalkResult = {
  speakerName: 'Người Qua Đường',
  title: 'Dân Làng',
  line: 'Chúc ngươi thượng lộ bình an trên hành trình tìm Ngọc Rồng!',
  actions: [],
};

function formatQuestTemplate(template: string, questTitle?: string): string {
  const cleanTitle = questTitle?.trim();
  const replacement = cleanTitle ? `"${cleanTitle}"` : 'nhiệm vụ này';
  return template.replace(/\{questTitle\}/g, replacement);
}

/**
 * Chọn câu thoại NPC thuần túy (không side-effect, không dùng `Math.random()`).
 *
 * Thứ tự ưu tiên:
 * 1. `questState === 'offer' | 'in_progress' | 'complete'` -> trả về đúng câu `questLines` tương ứng.
 * 2. `isFirstTalk === true` (khi không có NV) -> trả về `greeting`.
 * 3. `questState === 'none'` -> gom nhóm `[highTierLines (nếu powerTier >= 6), raceLines[race], ...idleLines]`
 *    rồi chọn theo `ctx.pickIndex` (mặc định `0`).
 */
export function pickNpcTalkLine(npcId: string, ctx: NpcTalkContext): NpcTalkResult {
  const profile = NPC_PROFILES[npcId];
  if (!profile) {
    return {
      ...FALLBACK_RESULT,
      actions: [],
    };
  }

  const actions: NpcAction[] = profile.actions.map((act) => ({ ...act }));

  // 1. Trạng thái nhiệm vụ luôn được ưu tiên cao nhất
  if (ctx.questState === 'offer') {
    return {
      speakerName: profile.speakerName,
      title: profile.title,
      line: formatQuestTemplate(profile.questLines.offer, ctx.questTitle),
      actions,
    };
  }

  if (ctx.questState === 'in_progress') {
    return {
      speakerName: profile.speakerName,
      title: profile.title,
      line: formatQuestTemplate(profile.questLines.inProgress, ctx.questTitle),
      actions,
    };
  }

  if (ctx.questState === 'complete') {
    return {
      speakerName: profile.speakerName,
      title: profile.title,
      line: formatQuestTemplate(profile.questLines.complete, ctx.questTitle),
      actions,
    };
  }

  // 2. Mở hộp thoại lần đầu khi không có nhiệm vụ
  if (ctx.isFirstTalk) {
    return {
      speakerName: profile.speakerName,
      title: profile.title,
      line: profile.greeting,
      actions,
    };
  }

  // 3. Gom pool hội thoại tự nhiên theo sức mạnh + chủng tộc + idleLines
  const pool: string[] = [];

  if (ctx.powerTier >= 6) {
    pool.push(...profile.highTierLines);
  }

  const raceLine = profile.raceLines?.[ctx.race];
  if (raceLine) {
    pool.push(raceLine);
  }

  pool.push(...profile.idleLines);

  const safeIndex =
    pool.length > 0 ? Math.abs(Math.floor(ctx.pickIndex ?? 0)) % pool.length : 0;
  const line = pool[safeIndex] ?? profile.greeting;

  return {
    speakerName: profile.speakerName,
    title: profile.title,
    line,
    actions,
  };
}