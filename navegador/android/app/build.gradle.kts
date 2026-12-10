plugins { id("com.android.application"); id("org.jetbrains.kotlin.android") }

android {
    namespace = "com.mibrowser"
    compileSdk = 34
    defaultConfig { applicationId = "com.mibrowser"; minSdk = 26; targetSdk = 34; versionCode = 1; versionName = "0.1.0" }
    buildTypes { release { isMinifyEnabled = true; proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt")) } }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    kotlinOptions { jvmTarget = "17" }
}

// Reutiliza la lista de bloqueo y el script de autorrelleno del escritorio
val syncShared by tasks.registering(Copy::class) {
    from("../../shared") { include("blocklist.txt", "cosmetic.css", "autofill.js") }
    into("src/main/assets")
}
tasks.named("preBuild") { dependsOn(syncShared) }

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.security:security-crypto:1.1.0-alpha06") // perfil cifrado
    implementation("androidx.webkit:webkit:1.11.0")
}
