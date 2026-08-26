const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = "https://rttlddizszqemvetfxvv.supabase.co";
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ0dGxkZGl6c3pxZW12ZXRmeHZ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAwNTM1NDAsImV4cCI6MjA4NTYyOTU0MH0.xViJ6MZxAzVgvKCrH3itfafHJxjOkhrNw-ysaoSwyKg";

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testSupabase() {
  console.log("🧪 Testing Supabase connection...\n");

  // Test 1: Check connection
  console.log("📡 Supabase URL:", supabaseUrl);
  console.log("🔑 Key length:", supabaseAnonKey.length, "\n");

  // Test 2: Try to read from table
  console.log("📖 Reading existing records...");
  const { data: existing, error: readError } = await supabase
    .from("chat_history")
    .select("*");

  if (readError) {
    console.error("❌ Read Error:", readError);
  } else {
    console.log("✅ Found", existing.length, "existing records");
    console.log(existing);
  }

  console.log("\n");

  // Test 3: Insert a test record
  console.log("💾 Inserting test record...");
  const { data, error } = await supabase
    .from("chat_history")
    .insert([
      {
        title: "Test from terminal - " + new Date().toLocaleTimeString(),
        timestamp: new Date().toISOString(),
      },
    ])
    .select();

  if (error) {
    console.error("❌ Insert Error:", error);
  } else {
    console.log("✅ Successfully inserted:");
    console.log(data);
  }
}

testSupabase();
