plugins {
    // AGP 9 sudah membawa dukungan Kotlin sendiri, jadi plugin Kotlin Android
    // tidak dipasang lagi (memasangnya justru membuat build gagal).
    id("com.android.application")
    id("org.jetbrains.kotlin.plugin.compose")
}

// Skema versi: major.minor.build. Build number datang dari CI.
val buildNumber = (project.findProperty("buildNumber") ?: "1").toString().toInt()
val appVersionName = (project.findProperty("appVersionName") ?: "0.2.0").toString()

// Kunci tetap dari GitHub Secrets supaya APK baru bisa menimpa yang lama.
val keystorePath = System.getenv("KURETUNE_KEYSTORE")

android {
    namespace = "com.kure.tune"
    compileSdk = 37
    // Compose 1.13 meminta SDK minor 37.1; AGP 9 mendukung level minor.
    compileSdkMinor = 1

    defaultConfig {
        applicationId = "com.kure.tune"
        minSdk = 26
        targetSdk = 37
        versionCode = buildNumber
        versionName = appVersionName
    }

    signingConfigs {
        if (keystorePath != null && file(keystorePath).exists() && file(keystorePath).length() > 0) {
            create("release") {
                storeFile = file(keystorePath)
                storeType = "PKCS12"
                storePassword = System.getenv("KURETUNE_STORE_PASSWORD")
                keyAlias = System.getenv("KURETUNE_KEY_ALIAS")
                keyPassword = System.getenv("KURETUNE_KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        release {
            // R8 membuang kode yang tidak dipakai dan mengecilkan resource.
            // Ini yang membedakan ukuran debug dan rilis.
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro",
            )
            signingConfigs.findByName("release")?.let { signingConfig = it }
        }
        debug {
            signingConfigs.findByName("release")?.let { signingConfig = it }
        }
    }

    buildFeatures {
        compose = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies {
    implementation(platform("androidx.compose:compose-bom:2026.12.00"))
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.foundation:foundation")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.activity:activity-compose:1.13.0")
    implementation("androidx.core:core-ktx:1.19.1")
}
