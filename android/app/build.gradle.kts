import java.io.FileInputStream
import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val noorWebUrl: String =
    (project.findProperty("NOOR_WEB_URL") as String?)?.trim()?.takeIf { it.isNotEmpty() }
        ?: System.getenv("NOOR_WEB_URL")?.trim()?.takeIf { it.isNotEmpty() }
        ?: "https://noor-eltaranisi.vercel.app"

val keystorePropertiesFile = rootProject.file("keystore.properties")
val keystoreProperties = Properties().apply {
    if (keystorePropertiesFile.exists()) {
        FileInputStream(keystorePropertiesFile).use { load(it) }
    }
}

val releaseStoreFilePath: String? =
    System.getenv("ANDROID_KEYSTORE_PATH")?.takeIf { it.isNotEmpty() }
        ?: keystoreProperties.getProperty("storeFile")?.takeIf { it.isNotEmpty() }

android {
    namespace = "eg.noor.islamic"
    compileSdk = 35

    defaultConfig {
        applicationId = "eg.noor.islamic"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        val escapedUrl = noorWebUrl.replace("\"", "\\\"")
        buildConfigField("String", "NOOR_WEB_URL", "\"$escapedUrl\"")
    }

    signingConfigs {
        if (releaseStoreFilePath != null && rootProject.file(releaseStoreFilePath).exists()) {
            create("release") {
                storeFile = rootProject.file(releaseStoreFilePath)
                storePassword = System.getenv("ANDROID_KEYSTORE_PASSWORD")
                    ?: keystoreProperties.getProperty("storePassword")
                    ?: "noor123456"
                keyAlias = System.getenv("ANDROID_KEY_ALIAS")
                    ?: keystoreProperties.getProperty("keyAlias")
                    ?: "noor"
                keyPassword = System.getenv("ANDROID_KEY_PASSWORD")
                    ?: keystoreProperties.getProperty("keyPassword")
                    ?: "noor123456"
                enableV1Signing = true
                enableV2Signing = true
            }
        }
    }

    buildTypes {
        debug {
            isMinifyEnabled = false
            versionNameSuffix = "-debug"
        }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            // Sign with custom release keystore if present, otherwise fall back to debug signing
            // so the produced APK is ALWAYS immediately installable on Android phones.
            signingConfig = signingConfigs.findByName("release")
                ?: signingConfigs.getByName("debug")
        }
    }

    buildFeatures {
        buildConfig = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
    implementation("androidx.activity:activity-ktx:1.9.3")
    implementation("androidx.swiperefreshlayout:swiperefreshlayout:1.1.0")
    implementation("androidx.webkit:webkit:1.12.1")
    implementation("androidx.browser:browser:1.8.0")
}
