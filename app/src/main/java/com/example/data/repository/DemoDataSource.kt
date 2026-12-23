package com.example.data.repository

import com.example.R
import com.example.data.model.AppNotification
import com.example.data.model.ChatMessage
import com.example.data.model.FeedPost
import com.example.data.model.FriendRelationship
import com.example.data.model.NotificationKind
import com.example.data.model.PostComment
import com.example.data.model.UserProfile

const val DEMO_CURRENT_USER_ID = "me_demo"

class DemoAuthRepository : AuthRepository {
  private var activeUser: UserProfile? = null

  override fun currentUser(): UserProfile? = activeUser

  override fun signInDemo(email: String, password: String): UserProfile {
    val nameGuess = email.substringBefore("@")
      .replace(".", " ")
      .replace("_", " ")
      .split(" ")
      .filter { it.isNotBlank() }
      .joinToString(" ") { it.replaceFirstChar { ch -> ch.uppercase() } }
      .ifBlank { "Aarav Rahman" }
    val handle = email.substringBefore("@").lowercase().replace(Regex("[^a-z0-9_]"), "").ifBlank { "friend" }
    val user = UserProfile(
      id = DEMO_CURRENT_USER_ID,
      name = nameGuess,
      username = handle,
      email = email.trim(),
      bioEn = "Exploring FRIENDSHIP locally. Coffee lover, sunset chaser & builder of small ideas.",
      bioBn = "লোকাল FRIENDSHIP প্রোটোটাইপ ঘুরে দেখছি। কফি, সূর্যাস্ত আর নতুন আইডিয়া ভালোবাসি।",
      locationEn = "Dhaka, Bangladesh",
      locationBn = "ঢাকা, বাংলাদেশ",
      joinedEn = "Joined December 2026",
      joinedBn = "যোগদান ডিসেম্বর ২০২৬",
      avatarColorIndex = 0,
      isOnline = true,
    )
    activeUser = user
    return user
  }

  override fun signUpDemo(name: String, username: String, email: String, bio: String): UserProfile {
    val cleanHandle = username.trim().lowercase().removePrefix("@")
      .replace(Regex("[^a-z0-9_]"), "")
      .ifBlank { name.trim().lowercase().replace(Regex("[^a-z0-9]"), "").take(12).ifBlank { "friend" } }
    val cleanBio = bio.trim().ifBlank { "New on FRIENDSHIP — excited to connect!" }
    val user = UserProfile(
      id = DEMO_CURRENT_USER_ID,
      name = name.trim(),
      username = cleanHandle,
      email = email.trim(),
      bioEn = cleanBio,
      bioBn = cleanBio,
      locationEn = "Dhaka, Bangladesh",
      locationBn = "ঢাকা, বাংলাদেশ",
      joinedEn = "Joined Today",
      joinedBn = "আজ যোগ দিয়েছেন",
      avatarColorIndex = 4,
      isOnline = true,
    )
    activeUser = user
    return user
  }

  override fun signInQuickDemo(): UserProfile {
    val user = UserProfile(
      id = DEMO_CURRENT_USER_ID,
      name = "Aarav Rahman",
      username = "aarav_r",
      email = "demo@friendship.local",
      bioEn = "Coffee, photography & weekend river walks. Testing the local FRIENDSHIP demo.",
      bioBn = "কফি, ফটোগ্রাফি আর বিকেলে নদীর ধারে হাঁটা পছন্দ করি। লোকাল FRIENDSHIP ডেমো ব্যবহার করছি।",
      locationEn = "Dhaka, Bangladesh",
      locationBn = "ঢাকা, বাংলাদেশ",
      joinedEn = "Joined December 2026",
      joinedBn = "যোগদান ডিসেম্বর ২০২৬",
      avatarColorIndex = 0,
      isOnline = true,
    )
    activeUser = user
    return user
  }

  override fun signOut() {
    activeUser = null
  }
}

class DemoSocialRepository : SocialRepository {
  override fun initialUsers(): List<UserProfile> = listOf(
    UserProfile(
      id = "u_nusrat",
      name = "Nusrat Jahan",
      username = "nusrat_j",
      bioEn = "UX enthusiast, chai & iced latte collector. Always down for a good book.",
      bioBn = "ইউএক্স ডিজাইন, চা আর আইসড কফি ভালোবাসি। ভালো বই পড়তে পছন্দ করি।",
      locationEn = "Chattogram, Bangladesh",
      locationBn = "চট্টগ্রাম, বাংলাদেশ",
      joinedEn = "Joined Jan 2026",
      joinedBn = "যোগদান জানুয়ারি ২০২৬",
      avatarColorIndex = 6,
      isOnline = true,
    ),
    UserProfile(
      id = "u_tanvir",
      name = "Tanvir Ahmed",
      username = "tanvir_lens",
      bioEn = "Chasing golden hours along rivers and quiet city streets.",
      bioBn = "নদীর তীর আর শহরের শান্ত রাস্তায় সোনালি সূর্যাস্তের ছবি তুলি।",
      locationEn = "Sylhet, Bangladesh",
      locationBn = "সিলেট, বাংলাদেশ",
      joinedEn = "Joined Feb 2026",
      joinedBn = "যোগদান ফেব্রুয়ারি ২০২৬",
      avatarColorIndex = 1,
      isOnline = true,
    ),
    UserProfile(
      id = "u_maya",
      name = "Maya Chowdhury",
      username = "maya_creates",
      bioEn = "Sketching by the window with soft lo-fi playlists and blue mugs.",
      bioBn = "জানালার পাশে বসে গান শুনতে শুনতে স্কেচ করতে ভালোবাসি।",
      locationEn = "Rajshahi, Bangladesh",
      locationBn = "রাজশাহী, বাংলাদেশ",
      joinedEn = "Joined Mar 2026",
      joinedBn = "যোগদান মার্চ ২০২৬",
      avatarColorIndex = 2,
      isOnline = true,
    ),
    UserProfile(
      id = "u_rafiq",
      name = "Rafiqul Islam",
      username = "rafiq_dev",
      bioEn = "Android learner & cricket fan. Building simple useful apps.",
      bioBn = "অ্যান্ড্রয়েড ডেভেলপমেন্ট শিখছি আর ক্রিকেট খুব ভালোবাসি।",
      locationEn = "Khulna, Bangladesh",
      locationBn = "খুলনা, বাংলাদেশ",
      joinedEn = "Joined Apr 2026",
      joinedBn = "যোগদান এপ্রিল ২০২৬",
      avatarColorIndex = 3,
      isOnline = false,
    ),
    UserProfile(
      id = "u_farhana",
      name = "Farhana Rahman",
      username = "farhana_r",
      bioEn = "Plant mom, home baker & weekend traveler.",
      bioBn = "গাছ লাগানো, কেক বেকিং আর ছুটির দিনে ঘুরতে যাওয়া আমার শখ।",
      locationEn = "Dhaka, Bangladesh",
      locationBn = "ঢাকা, বাংলাদেশ",
      joinedEn = "Joined May 2026",
      joinedBn = "যোগদান মে ২০২৬",
      avatarColorIndex = 5,
      isOnline = true,
    ),
    UserProfile(
      id = "u_sohag",
      name = "Sohag Hossain",
      username = "sohag_h",
      bioEn = "Music producer and night cyclist. Let's talk playlists!",
      bioBn = "মিউজিক আর রাতে সাইক্লিং পছন্দ করি। ভালো প্লেলিস্ট শেয়ার করুন!",
      locationEn = "Cumilla, Bangladesh",
      locationBn = "কুমিল্লা, বাংলাদেশ",
      joinedEn = "Joined Jun 2026",
      joinedBn = "যোগদান জুন ২০২৬",
      avatarColorIndex = 7,
      isOnline = false,
    ),
    UserProfile(
      id = "u_sadia",
      name = "Sadia Islam",
      username = "sadia_notes",
      bioEn = "Medical student keeping tiny joyful daily journals.",
      bioBn = "মেডিকেল ছাত্রী। প্রতিদিন ছোট ছোট আনন্দের মুহূর্ত লিখে রাখি।",
      locationEn = "Mymensingh, Bangladesh",
      locationBn = "ময়মনসিংহ, বাংলাদেশ",
      joinedEn = "Joined Aug 2026",
      joinedBn = "যোগদান আগস্ট ২০২৬",
      avatarColorIndex = 4,
      isOnline = false,
    ),
  )

  override fun initialPosts(): List<FeedPost> = listOf(
    FeedPost(
      id = "p_1",
      authorId = "u_nusrat",
      authorName = "Nusrat Jahan",
      authorUsername = "nusrat_j",
      authorColorIndex = 6,
      textEn = "Slow morning iced coffee and planning our weekend meetup notebook! Who's joining us on Saturday? ☕",
      textBn = "সকালের শান্ত আইসড কফি আর ছুটির দিনের আড্ডার প্ল্যান! শনিবার কে কে আসছেন? ☕",
      imageRes = R.drawable.img_post_coffee,
      likedByMe = false,
      likeCount = 24,
      comments = listOf(
        PostComment(
          id = "c_1",
          authorId = "u_maya",
          authorName = "Maya Chowdhury",
          authorColorIndex = 2,
          text = "Count me in! That spot looks so bright and peaceful.",
          timeEn = "12m ago",
          timeBn = "১২ মি. আগে",
        ),
        PostComment(
          id = "c_2",
          authorId = "u_tanvir",
          authorName = "Tanvir Ahmed",
          authorColorIndex = 1,
          text = "Bringing my camera too!",
          timeEn = "8m ago",
          timeBn = "৮ মি. আগে",
        ),
      ),
      timeEn = "18m ago",
      timeBn = "১৮ মি. আগে",
    ),
    FeedPost(
      id = "p_2",
      authorId = "u_tanvir",
      authorName = "Tanvir Ahmed",
      authorUsername = "tanvir_lens",
      authorColorIndex = 1,
      textEn = "Golden hour hit differently by the river today. Five minutes of calm sky resets everything.",
      textBn = "আজ নদীর ধারে সূর্যাস্তটা অসাধারণ ছিল। এমন শান্ত আকাশ দেখলে মন ভালো হয়ে যায়।",
      imageRes = R.drawable.img_post_sunset,
      likedByMe = true,
      likeCount = 41,
      comments = listOf(
        PostComment(
          id = "c_3",
          authorId = "u_nusrat",
          authorName = "Nusrat Jahan",
          authorColorIndex = 6,
          text = "The reflection colors on the water are unreal!",
          timeEn = "40m ago",
          timeBn = "৪০ মি. আগে",
        ),
      ),
      timeEn = "1h ago",
      timeBn = "১ ঘণ্টা আগে",
    ),
    FeedPost(
      id = "p_3",
      authorId = "u_maya",
      authorName = "Maya Chowdhury",
      authorUsername = "maya_creates",
      authorColorIndex = 2,
      textEn = "Reorganized my sunlit corner today — clear sky outside, fresh sketchbook, and a sky-blue mug. Ready for a creative week!",
      textBn = "আজ আমার পড়ার টেবিলটা নতুন করে সাজালাম — বাইরে নীল আকাশ, স্কেচবুক আর নীল কফির মগ।",
      imageRes = R.drawable.img_post_workspace,
      likedByMe = false,
      likeCount = 19,
      comments = emptyList(),
      timeEn = "3h ago",
      timeBn = "৩ ঘণ্টা আগে",
    ),
    FeedPost(
      id = "p_4",
      authorId = "u_rafiq",
      authorName = "Rafiqul Islam",
      authorUsername = "rafiq_dev",
      authorColorIndex = 3,
      textEn = "Friendly reminder: check in on a friend today. Even a short 'how are you?' makes someone's day brighter. 💙",
      textBn = "একটা ছোট্ট রিমাইন্ডার: আজ একজন বন্ধুকে খোঁজ নিন। শুধু 'কেমন আছো?' বললেও দিনটা সুন্দর হয়ে যায়। 💙",
      likedByMe = false,
      likeCount = 32,
      comments = listOf(
        PostComment(
          id = "c_4",
          authorId = "u_farhana",
          authorName = "Farhana Rahman",
          authorColorIndex = 5,
          text = "Needed to hear this today, thank you Rafiq!",
          timeEn = "2h ago",
          timeBn = "২ ঘণ্টা আগে",
        ),
      ),
      timeEn = "5h ago",
      timeBn = "৫ ঘণ্টা আগে",
    ),
  )

  override fun initialRelationships(): Map<String, FriendRelationship> = mapOf(
    "u_nusrat" to FriendRelationship.FRIEND,
    "u_tanvir" to FriendRelationship.FRIEND,
    "u_maya" to FriendRelationship.FRIEND,
    "u_rafiq" to FriendRelationship.REQUEST_RECEIVED,
    "u_farhana" to FriendRelationship.REQUEST_RECEIVED,
    "u_sohag" to FriendRelationship.NONE,
    "u_sadia" to FriendRelationship.NONE,
  )

  override fun initialMessages(currentUserId: String): List<ChatMessage> = listOf(
    ChatMessage(
      id = "m_1",
      peerUserId = "u_nusrat",
      senderId = "u_nusrat",
      text = "Hey! Loved your photo from last weekend.",
      timeLabel = "10:12 AM",
    ),
    ChatMessage(
      id = "m_2",
      peerUserId = "u_nusrat",
      senderId = currentUserId,
      text = "Thanks Nusrat! Are we still on for Saturday coffee?",
      timeLabel = "10:15 AM",
    ),
    ChatMessage(
      id = "m_3",
      peerUserId = "u_nusrat",
      senderId = "u_nusrat",
      text = "Yes! 4 PM by the park cafe sounds perfect ☕",
      timeLabel = "10:17 AM",
    ),
    ChatMessage(
      id = "m_4",
      peerUserId = "u_tanvir",
      senderId = "u_tanvir",
      text = "Sending you the sunset walk spot later!",
      timeLabel = "Yesterday",
    ),
    ChatMessage(
      id = "m_5",
      peerUserId = "u_maya",
      senderId = "u_maya",
      text = "Started a new sketchbook today, will share soon!",
      timeLabel = "Yesterday",
    ),
  )

  override fun initialNotifications(): List<AppNotification> = listOf(
    AppNotification(
      id = "n_1",
      kind = NotificationKind.FRIEND_REQUEST,
      actorId = "u_rafiq",
      actorName = "Rafiqul Islam",
      actorColorIndex = 3,
      textEn = "sent you a friend request.",
      textBn = "আপনাকে বন্ধুত্বের অনুরোধ পাঠিয়েছেন।",
      timeEn = "5m ago",
      timeBn = "৫ মি. আগে",
      isRead = false,
      relatedUserId = "u_rafiq",
    ),
    AppNotification(
      id = "n_2",
      kind = NotificationKind.FRIEND_REQUEST,
      actorId = "u_farhana",
      actorName = "Farhana Rahman",
      actorColorIndex = 5,
      textEn = "sent you a friend request.",
      textBn = "আপনাকে বন্ধুত্বের অনুরোধ পাঠিয়েছেন।",
      timeEn = "22m ago",
      timeBn = "২২ মি. আগে",
      isRead = false,
      relatedUserId = "u_farhana",
    ),
    AppNotification(
      id = "n_3",
      kind = NotificationKind.LIKE,
      actorId = "u_nusrat",
      actorName = "Nusrat Jahan",
      actorColorIndex = 6,
      textEn = "liked a photo post in your circle.",
      textBn = "আপনার ফিডের একটি ছবিতে লাইক দিয়েছেন।",
      timeEn = "1h ago",
      timeBn = "১ ঘণ্টা আগে",
      isRead = false,
      relatedPostId = "p_2",
    ),
    AppNotification(
      id = "n_4",
      kind = NotificationKind.COMMENT,
      actorId = "u_maya",
      actorName = "Maya Chowdhury",
      actorColorIndex = 2,
      textEn = "commented on Nusrat's coffee meetup post.",
      textBn = "নুসরাতের কফি মিটআপ পোস্টে মন্তব্য করেছেন।",
      timeEn = "2h ago",
      timeBn = "২ ঘণ্টা আগে",
      isRead = true,
      relatedPostId = "p_1",
    ),
    AppNotification(
      id = "n_5",
      kind = NotificationKind.MESSAGE,
      actorId = "u_nusrat",
      actorName = "Nusrat Jahan",
      actorColorIndex = 6,
      textEn = "sent a demo message: \"4 PM by the park cafe!\"",
      textBn = "একটি ডেমো মেসেজ পাঠিয়েছেন: \"বিকেল ৪টায় পার্ক ক্যাফেতে!\"",
      timeEn = "3h ago",
      timeBn = "৩ ঘণ্টা আগে",
      isRead = true,
      relatedUserId = "u_nusrat",
    ),
  )
}
